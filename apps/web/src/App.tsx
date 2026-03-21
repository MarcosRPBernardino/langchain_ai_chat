import { useEffect, useMemo, useRef, useState } from "react";

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

const DEFAULT_SYSTEM: ChatMessage = {
  role: "system",
  content:
    "You are a helpful assistant. Explain things clearly, with easy-to-read formatting when useful.",
};

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([DEFAULT_SYSTEM]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const uiMessages = useMemo(
    () => messages.filter((m) => m.role !== "system"),
    [messages]
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [uiMessages.length, loading]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    setError(null);
    setLoading(true);

    const next = [...messages, { role: "user", content: text } as ChatMessage];
    setMessages(next);
    setInput("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });

      const data = (await res.json()) as
        | { role: "assistant"; content: string }
        | { error: string };

      if (!res.ok || "error" in data) {
        throw new Error("error" in data ? data.error : "Request failed");
      }

      setMessages((prev) => [...prev, { role: "assistant", content: data.content }]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto flex min-h-screen max-w-4xl flex-col px-4 py-6">
        <header className="mb-4">
          <h1 className="text-xl font-semibold tracking-tight">AI Chat</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Clean, readable UI. Your API key stays on the server.
          </p>
        </header>

        <main className="flex-1">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4 shadow-sm">
            <div className="space-y-3">
              {uiMessages.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-800 p-6 text-sm text-zinc-400">
                  Type a message below to start.
                </div>
              ) : null}

              {uiMessages.map((m, idx) => (
                <div
                  key={idx}
                  className={
                    m.role === "user"
                      ? "flex justify-end"
                      : "flex justify-start"
                  }
                >
                  <div
                    className={
                      m.role === "user"
                        ? "max-w-[85%] rounded-2xl bg-zinc-100 px-4 py-3 text-zinc-900"
                        : "max-w-[85%] rounded-2xl border border-zinc-800 bg-zinc-950/40 px-4 py-3 text-zinc-100"
                    }
                  >
                    <div className="whitespace-pre-wrap text-[15px] leading-6">
                      {m.content}
                    </div>
                  </div>
                </div>
              ))}

              {loading ? (
                <div className="flex justify-start">
                  <div className="max-w-[85%] rounded-2xl border border-zinc-800 bg-zinc-950/40 px-4 py-3 text-zinc-300">
                    <div className="text-[15px] leading-6">Thinking…</div>
                  </div>
                </div>
              ) : null}

              <div ref={bottomRef} />
            </div>
          </div>

          {error ? (
            <div className="mt-3 rounded-xl border border-red-900/50 bg-red-950/30 p-3 text-sm text-red-200">
              {error}
            </div>
          ) : null}
        </main>

        <footer className="mt-4">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-3">
            <div className="flex gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void send();
                  }
                }}
                placeholder="Write a message… (Enter to send, Shift+Enter for new line)"
                className="min-h-[44px] flex-1 resize-none rounded-xl border border-zinc-800 bg-zinc-950/40 px-3 py-2 text-[15px] leading-6 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-600"
              />
              <button
                onClick={() => void send()}
                disabled={loading || !input.trim()}
                className="h-[44px] shrink-0 rounded-xl bg-zinc-100 px-4 text-sm font-semibold text-zinc-900 hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                Send
              </button>
            </div>
          </div>
          <div className="mt-3 text-xs text-zinc-500">
            API: http://localhost:3001 | Web: http://localhost:5173
          </div>
        </footer>
      </div>
    </div>
  );
}
