import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import OpenAI from "openai";

dotenv.config({ path: "../../.env" });

process.env.OPENAI_API_KEY ||= process.env.API_KEY;

if (!process.env.OPENAI_API_KEY) {
  throw new Error("Missing OPENAI_API_KEY in .env");
}

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

type ClientMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

/**
 * Determines whether the user's question likely needs a real-time web search.
 * Errs on the side of searching.
 */
function needsWebSearch(query: string): boolean {
  const skipPatterns = [
    /^(translate|traduz|escreva|write|explain|explique|como funciona|how does|what is a |o que é )/i,
    /\b(algorithm|sorting|regex|syntax|grammar|poem|joke|story|história|code|código)\b/i,
  ];
  if (skipPatterns.some((r) => r.test(query))) return false;

  const searchPatterns = [
    /\b(who is|quem é|quem foi|who was|who are)\b/i,
    /\b(president|presidente|prime minister|premier|chancellor|ceo|director|leader|líder|pope|papa)\b/i,
    /\b(current|atual|agora|today|hoje|now|latest|recent|recente|2024|2025|2026|2027)\b/i,
    /\b(news|notícia|weather|tempo|price|preço|stock|ação|score|resultado)\b/i,
    /\b(election|eleição|elected|eleito|inauguration|posse|won|winner)\b/i,
    /\b(died|morreu|passed away|faleceu|appointed|nomeado)\b/i,
  ];
  return searchPatterns.some((r) => r.test(query));
}

app.post("/api/chat", async (req, res) => {
  try {
    const { messages, model } = req.body as {
      messages?: ClientMessage[];
      model?: string;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: "messages is required" });
      return;
    }

    // Separate system msg from conversation
    const systemMsg = messages.find((m) => m.role === "system");
    const conversationMsgs = messages.filter((m) => m.role !== "system");

    // Last user message (the actual question)
    const lastUserMsg = [...conversationMsgs].reverse().find((m) => m.role === "user");
    const lastUserText = lastUserMsg?.content ?? "";

    const todayStr = new Date().toISOString().split("T")[0];

    const baseSystem =
      systemMsg?.content ??
      "You are a helpful assistant. Explain things clearly, with easy-to-read formatting when useful.";

    const useSearch = needsWebSearch(lastUserText);

    if (useSearch) {
      // ── Path A: use gpt-4o-search-preview which has built-in web search ──
      // This model always fetches live results from the web.
      const searchMessages = conversationMsgs.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

      // The search model doesn't support a system message in the same way;
      // prepend instructions as the first user message turn instead.
      const instructionPrefix = `[Instructions: Today is ${todayStr}. ${baseSystem} Always search the web for up-to-date information before answering.]\n\n`;
      if (searchMessages.length > 0 && searchMessages[0].role === "user") {
        searchMessages[0] = {
          ...searchMessages[0],
          content: instructionPrefix + searchMessages[0].content,
        };
      }

      const searchResponse = await openai.chat.completions.create({
        model: "gpt-4o-search-preview",
        web_search_options: {},
        messages: searchMessages,
      } as Parameters<typeof openai.chat.completions.create>[0]);

      const content = searchResponse.choices[0]?.message?.content ?? "";
      res.json({ role: "assistant", content });
    } else {
      // ── Path B: regular model for non-factual queries ──
      const requestedModel = model ?? "gpt-4.1";
      const lcMessages = [
        { role: "system" as const, content: `${baseSystem}\n\nToday's date is ${todayStr}.` },
        ...conversationMsgs.map((m) => ({
          role: m.role as "system" | "user" | "assistant",
          content: m.content,
        })),
      ];

      const regularResponse = await openai.chat.completions.create({
        model: requestedModel,
        messages: lcMessages,
        temperature: 0.6,
        max_tokens: 4096,
      });

      const content = regularResponse.choices[0]?.message?.content ?? "";
      res.json({ role: "assistant", content });
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    console.error("[/api/chat] error:", message);
    res.status(500).json({ error: message });
  }
});

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
