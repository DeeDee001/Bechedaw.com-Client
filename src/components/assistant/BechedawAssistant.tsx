"use client";

import { Bot, Loader2, MapPin, Send, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

interface RecommendedItem {
  id: string;
  title: string;
  priceBDT: number;
  condition: string;
  location: string;
  category: string;
  image: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  recommendations?: RecommendedItem[];
}

const SUGGESTED_PROMPTS = [
  "I need a used iPhone under 30,000 BDT in Dhaka",
  "Show me laptops or cameras available right now",
  "How does seller verification and payment work?",
];

export function BechedawAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hi! I'm Bechedaw Assistant. Tell me what pre-owned item, budget, or city you're looking for, and I'll match live verified listings for you.",
    },
  ]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = { role: "user", text: trimmed };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await apiFetch<{
        success: boolean;
        data: {
          reply: string;
          recommendations: RecommendedItem[];
        };
      }>("/api/assistant/chat", {
        method: "POST",
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-6).map((m) => ({
            role: m.role,
            text: m.text,
          })),
        }),
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: res.data.reply,
          recommendations: res.data.recommendations,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            err instanceof Error
              ? err.message
              : "Sorry, I couldn't connect to the assistant service right now.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {/* Trigger button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Bechedaw Assistant"
          className="fixed right-5 bottom-5 z-40 flex items-center gap-2.5 rounded-full border border-[#0D5C46]/20 bg-[#0D5C46] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:scale-[1.02] hover:bg-[#094333]"
        >
          <Sparkles className="h-4 w-4 text-amber-300" />
          <span>Bechedaw Assistant</span>
        </button>
      )}

      {/* Drawer */}
      {open && (
        <div className="fixed right-4 bottom-4 z-50 flex h-[540px] w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-[#E2DFD5] bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-[#0D5C46] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                <Bot className="h-4 w-4 text-amber-200" />
              </div>
              <div>
                <h3 className="text-sm font-bold leading-tight">
                  Bechedaw Assistant
                </h3>
                <p className="text-[11px] text-emerald-100/80">
                  Live inventory shopping helper
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="rounded-lg p-1 text-white/80 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#F6F5F0] p-3.5">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-[#0D5C46] text-white"
                      : "border border-[#E2DFD5] bg-white text-[#171918]"
                  }`}
                >
                  {msg.text}
                </div>

                {msg.recommendations && msg.recommendations.length > 0 && (
                  <div className="mt-2 w-full space-y-1.5">
                    {msg.recommendations.map((item) => (
                      <Link
                        key={item.id}
                        href={`/listings/${item.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg border border-[#E2DFD5] bg-white p-2 transition hover:border-[#0D5C46]"
                      >
                        <img
                          src={
                            item.image ||
                            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=200&q=60"
                          }
                          alt={item.title}
                          className="h-11 w-11 shrink-0 rounded-md object-cover bg-[#EFEDE6]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-[#171918]">
                            {item.title}
                          </p>
                          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#5C615E]">
                            <span className="font-bold text-[#0D5C46] tabular-nums">
                              {formatPrice(item.priceBDT)}
                            </span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-0.5">
                              <MapPin className="h-3 w-3" />
                              {item.location}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 rounded-xl border border-[#E2DFD5] bg-white px-3.5 py-2.5 text-xs text-[#5C615E] w-fit">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0D5C46]" />
                Searching live listings...
              </div>
            )}

            {messages.length === 1 && (
              <div className="space-y-1.5 pt-2">
                <p className="text-[11px] font-semibold text-[#5C615E]">
                  Try asking:
                </p>
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="block w-full rounded-lg border border-[#E2DFD5] bg-white px-3 py-2 text-left text-xs text-[#171918] transition hover:border-[#0D5C46] hover:bg-[#E7F2EE]/40"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#E2DFD5] bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about products, budget, or rules..."
              disabled={loading}
              className="h-9 flex-1 rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-xs text-[#171918] placeholder:text-[#767B77] focus:border-[#0D5C46] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0D5C46] text-white transition hover:bg-[#094333] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
