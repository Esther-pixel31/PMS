"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Send } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import { apiFetch } from "@/lib/api";

interface TicketReply {
  id: string;
  author_email: string;
  is_admin_reply: boolean;
  message: string;
  created_at: string;
}

interface TicketWithReplies {
  id: string;
  subject: string;
  description: string;
  status: string;
  priority: string;
  replies: TicketReply[];
}

const STATUS_STYLES: Record<string, string> = {
  open: "bg-red-50 text-red-600",
  in_progress: "bg-amber-50 text-amber-600",
  resolved: "bg-green-50 text-green-600",
  closed: "bg-gray-100 text-gray-600",
};

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [ticket, setTicket] = useState<TicketWithReplies | null>(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function loadTicket() {
    setLoading(true);
    apiFetch<TicketWithReplies>(`/support/tickets/${id}`)
      .then(setTicket)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load ticket"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadTicket(); }, [id]);

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);
    try {
      await apiFetch(`/support/tickets/${id}/replies`, {
        method: "POST",
        body: JSON.stringify({ message }),
      });
      setMessage("");
      loadTicket();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to send reply");
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <TopBar />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Support", href: "/support" }, { label: "Ticket" }]} left={<PageGreeting />} />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2 max-w-3xl">
        <button onClick={() => router.push("/support")} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-4">
          <ArrowLeft size={16} /> Back to tickets
        </button>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-4 mb-4">{error}</div>}
        {loading && <p className="text-gray-400">Loading...</p>}

        {ticket && (
          <>
            <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
              <div className="flex items-start justify-between mb-3">
                <h1 className="text-lg font-bold text-gray-900">{ticket.subject}</h1>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[ticket.status]}`}>
                  {ticket.status.replace("_", " ")}
                </span>
              </div>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
            </div>

            <div className="space-y-3 mb-6">
              {ticket.replies.map((r) => (
                <div
                  key={r.id}
                  className={`rounded-xl p-4 max-w-lg ${r.is_admin_reply ? "bg-blue-50" : "bg-gray-50 ml-auto"}`}
                >
                  <p className="text-xs text-gray-500 mb-1">
                    {r.is_admin_reply ? "Support Team" : "You"} — {new Date(r.created_at).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-800 whitespace-pre-wrap">{r.message}</p>
                </div>
              ))}
              {ticket.replies.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-4">No replies yet — we&apos;ll respond soon.</p>
              )}
            </div>

            {ticket.status !== "closed" && (
              <form onSubmit={handleReply} className="flex gap-3">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type a reply..."
                  className="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-5 py-2.5"
                >
                  <Send size={15} /> {sending ? "Sending..." : "Reply"}
                </button>
              </form>
            )}
          </>
        )}
      </main>
    </div>
  );
}