"use client";

import { MessageSquare, Send } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAppAuth } from "@/components/auth/AuthContext";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/utils";

interface Thread {
  listingId: string;
  listingTitle: string;
  listingImage: string;
  listingPrice: number;
  peerId: string;
  peerName: string;
  peerImage: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

interface ChatMsg {
  _id: string;
  senderId: string;
  content: string;
  createdAt: string;
}

export function MessagesPanel() {
  const { user } = useAppAuth();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [active, setActive] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const loadThreads = useCallback(async () => {
    try {
      const res = await apiFetch<{ success: boolean; data: Thread[] }>(
        "/api/messages/conversations",
        { auth: true }
      );
      const list = res.data || [];
      setThreads(list);
      if (list.length > 0 && !active) {
        setActive(list[0]);
      }
    } catch {
      setThreads([]);
    } finally {
      setLoading(false);
    }
  }, [active]);

  useEffect(() => {
    loadThreads();
  }, [loadThreads]);

  const loadMessages = useCallback(async (t: Thread) => {
    try {
      const res = await apiFetch<{ success: boolean; data: ChatMsg[] }>(
        `/api/messages/thread/${t.listingId}/${t.peerId}`,
        { auth: true }
      );
      setMessages(res.data || []);
    } catch {
      setMessages([]);
    }
  }, []);

  useEffect(() => {
    if (active) loadMessages(active);
  }, [active, loadMessages]);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!active || !text.trim()) return;
    setSending(true);
    try {
      await apiFetch("/api/messages", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          listingId: active.listingId,
          receiverId: active.peerId,
          content: text.trim(),
        }),
      });
      setText("");
      await loadMessages(active);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send");
    } finally {
      setSending(false);
    }
  };

  if (loading) return <DashboardSkeleton rows={4} />;

  if (threads.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#CDC9BC] bg-white p-12 text-center">
        <MessageSquare className="mx-auto h-8 w-8 text-[#767B77]" />
        <p className="mt-3 text-base font-bold text-[#171918]">
          No conversations yet
        </p>
        <p className="mt-1 text-sm text-[#5C615E]">
          Use &ldquo;Message Seller&rdquo; on any listing page to ask questions
          directly.
        </p>
      </div>
    );
  }

  return (
    <div className="grid h-[560px] grid-cols-1 overflow-hidden rounded-2xl border border-[#E2DFD5] bg-white md:grid-cols-12">
      {/* Threads List */}
      <div className="overflow-y-auto border-b border-[#E2DFD5] md:col-span-4 md:border-r md:border-b-0">
        {threads.map((t) => {
          const isSelected =
            active?.listingId === t.listingId && active?.peerId === t.peerId;
          return (
            <button
              key={`${t.listingId}:${t.peerId}`}
              type="button"
              onClick={() => setActive(t)}
              className={`flex w-full items-center gap-3 border-b border-[#F0EDE4] p-3.5 text-left transition ${
                isSelected ? "bg-[#E7F2EE]/70" : "hover:bg-[#F6F5F0]"
              }`}
            >
              <img
                src={
                  t.listingImage ||
                  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=150&q=60"
                }
                alt={t.listingTitle}
                className="h-11 w-11 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs font-bold text-[#171918]">
                    {t.peerName}
                  </p>
                  {t.unreadCount > 0 && (
                    <span className="rounded-full bg-[#D95D24] px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {t.unreadCount}
                    </span>
                  )}
                </div>
                <p className="truncate text-[11px] font-medium text-[#0D5C46]">
                  {t.listingTitle}
                </p>
                <p className="truncate text-[11px] text-[#767B77]">
                  {t.lastMessage}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Thread */}
      <div className="flex flex-col md:col-span-8">
        {active && (
          <>
            <div className="flex items-center justify-between border-b border-[#E2DFD5] bg-[#F6F5F0] px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#171918]">
                  {active.peerName}
                </p>
                <p className="truncate text-xs text-[#5C615E]">
                  {active.listingTitle} • {formatPrice(active.listingPrice)}
                </p>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {messages.map((m) => {
                const mine = m.senderId === user?.id;
                return (
                  <div
                    key={m._id}
                    className={`flex flex-col ${
                      mine ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[78%] rounded-xl px-3.5 py-2 text-xs leading-relaxed ${
                        mine
                          ? "bg-[#0D5C46] text-white"
                          : "border border-[#E2DFD5] bg-[#F6F5F0] text-[#171918]"
                      }`}
                    >
                      {m.content}
                    </div>
                    <span className="mt-1 text-[10px] text-[#767B77]">
                      {formatDate(m.createdAt)}
                    </span>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-[#E2DFD5] p-3"
            >
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write a message..."
                className="h-10 flex-1 rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !text.trim()}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0D5C46] px-4 text-sm font-semibold text-white hover:bg-[#094333] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                Send
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
