import { initChatModel } from "langchain";
import { DuckDuckGoSearch } from "@langchain/community/tools/duckduckgo_search";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import dotenv from "dotenv";

dotenv.config();

const openaiApiKey = process.env.OPENAI_API_KEY;

if (!openaiApiKey) {
  throw new Error(
    "Missing credentials. Set OPENAI_API_KEY in your .env (or set API_KEY and it will be mapped)."
  );
}

// Adicionando verbose ao modelo
const model = await initChatModel("gpt-5.2", { temperature: 0, timeout: 120_000, maxTokens: 500, maxRetries: 3 });

// Configuração do Web Search Tool (DuckDuckGo Search)
const searchTool = new DuckDuckGoSearch({ maxResults: 3 });
const tools = [searchTool];

// Criação do prompt do agente usando o stateModifier
const systemPrompt = "Você é um assistente de IA. Você DEVE usar a ferramenta de pesquisa na web obrigatoriamente para responder sobre fatos reais, como por exemplo quem é o presidente atual de algum lugar.";

// Criação do agente que chama ferramentas, agora na interface LangGraph
const agent = createReactAgent({
  llm: model,
  tools,
  stateModifier: systemPrompt,
});

const prompt = ` Who is the President of Ireland today?`;
console.log("Executando o agente integrado com pesquisa na web. Aguarde os logs de ativação da tool...");

// Chama o agent enviando as messages
const response = await agent.invoke({
  messages: [{ role: "user", content: prompt }]
}, { configurable: { thread_id: "1" } });

console.log("\n=========================");
console.log("🛠️ Tool Calls realizadas pelo Agent:");
// O LangGraph expõe todas as tool calls efetuadas dentro do array de mensagens
response.messages.filter((m: any) => m._getType() === 'tool').forEach((tm: any) => {
  console.log(`- Pesquisa com DuckDuckGo retornou: ${tm.content.substring(0, 100)}...`);
});

console.log("\n✅ Resposta Final:");
const lastMessage = response.messages[response.messages.length - 1];
console.log(lastMessage.content);