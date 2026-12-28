"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PERSONALITIES, PLATFORM_DISCLOSURE } from "@/lib/personalities";
import type { ChatMessage, ChatSuccessResponse } from "@/lib/types";

interface DisplayMessage extends ChatMessage {
  id: string;
  pending?: boolean;
}

const borderAccent: Record<string, string> = {
  emerald: "border-emerald-500/50",
  sky: "border-sky-500/50",
  amber: "border-amber-500/50",
};

const chipAccent: Record<string, string> = {
  emerald: "bg-emerald-500/15 text-emerald-300",
  sky: "bg-sky-500/15 text-sky-300",
  amber: "bg-amber-500/15 text-amber-300",
};

const monogramBg: Record<string, string> = {
  emerald: "bg-emerald-500/20 text-emerald-300",
  sky: "bg-sky-500/20 text-sky-300",
  amber: "bg-amber-500/20 text-amber-300",
};

const SUGGESTIONS: Record<string, string[]> = {
  "islamic-scholar": [
    "What does patience (sabr) mean in Islam?",
    "How is charity (zakat) described in the Quran?",
  ],
  "scientist-thinker": [
    "How does the scientific method correct its own mistakes?",
    "Why do new medicines need clinical trials?",
  ],
  "business-mentor": [
    "How do I validate a startup idea cheaply?",
    "What should an MVP include - and what should it not?",
  ],
};

export default function ChatWindow() {
  const searchParams = useSearchParams();
  const personaFromUrl = searchParams.get("persona");
  const [personalityId, setPersonalityId] = useState<string>(PERSONALITIES[0].id);
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Apply ?persona= from the URL once on mount.
  useEffect(() => {
    if (personaFromUrl && PERSONALITIES.some((p) => p.id === personaFromUrl)) {
      setPersonalityId(personaFromUrl);
    }
  }, [personaFromUrl]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const personality = PERSONALITIES.find((p) => p.id === personalityId) ?? PERSONALITIES[0];

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setError(null);
    const userMsg: DisplayMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
    };
    const pendingId = crypto.randomUUID();
    const history = [...messages, userMsg];
    setMessages([...history, { id: pendingId, role: "assistant", content: "", pending: true }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          personalityId,
          messages: history.map(({ role, content }) => ({ role, content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data?.hint
            ? `${data.error ?? `Request failed (${res.status})`} (${data.hint})`
            : (data?.error ?? `Request failed (${res.status})`),
        );
      }
      const reply = (data as ChatSuccessResponse).reply;
      setMessages((prev) =>
        prev.map((m) => (m.id === pendingId ? { ...m, content: reply, pending: false } : m)),
      );
    } catch (e) {
      setMessages((prev) => prev.filter((m) => m.id !== pendingId));
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function clearConversation() {
    setMessages([]);
    setError(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold ${
              monogramBg[personality.accentColor] ?? "bg-slate-700 text-slate-200"
            }`}
          >
            {personality.icon}
          </span>
          <div>
            <label htmlFor="persona-select" className="text-xs text-slate-400">
              Choose personality
            </label>
            <select
              id="persona-select"
              value={personalityId}
              onChange={(e) => {
                setPersonalityId(e.target.value);
                clearConversation();
              }}
              className="block rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            >
              {PERSONALITIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.icon} - {p.displayName}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          onClick={clearConversation}
          disabled={messages.length === 0 || loading}
          className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 transition hover:border-slate-500 hover:text-white disabled:opacity-40"
        >
          Clear conversation
        </button>
      </div>

      <div className="flex h-[60vh] flex-col overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
        {messages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <span
              className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl font-bold ${
                monogramBg[personality.accentColor] ?? "bg-slate-700 text-slate-200"
              }`}
            >
              {personality.icon}
            </span>
            <p className="max-w-md text-sm text-slate-400">
              You are chatting with{" "}
              <span className="font-semibold text-slate-200">{personality.displayName}</span>{" "}
              - an AI-generated persona, not a real person. {personality.tagline}
            </p>
            <div className="flex flex-col gap-2">
              {(SUGGESTIONS[personality.id] ?? []).map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:border-indigo-500 hover:text-white"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm ${
                    m.role === "user"
                      ? "bg-indigo-600 text-white"
                      : `border ${
                          borderAccent[personality.accentColor] ?? "border-slate-700"
                        } bg-slate-900 text-slate-100`
                  }`
                >
                  {m.role === "assistant" && (
                    <span
                      className={`mb-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                        chipAccent[personality.accentColor] ?? "bg-slate-700 text-slate-300"
                      }`}
                    >
                      AI persona - not a real person
                    </span>
                  )}
                  {m.pending ? (
                    <span className="flex gap-1 py-1">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:0ms]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:150ms]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:300ms]" />
                    </span>
                  ) : (
                    m.content
                  )}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex items-end gap-2"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage(input);
            }
          }}
          rows={2}
          placeholder={`Ask ${personality.displayName} anything...`}
          className="flex-1 resize-none rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || input.trim().length === 0}
          className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-40"
        >
          Send
        </button>
      </form>

      <p className="text-center text-xs text-slate-500">{PLATFORM_DISCLOSURE}</p>
    </div>
  );
}
