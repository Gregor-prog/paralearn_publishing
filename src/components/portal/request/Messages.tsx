"use client";

import { useId, useState, type FormEvent } from "react";
import { api } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";
import type { Message } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";

export default function Messages({ requestId, messages, meId, onSent, staff = false }: { requestId: string; messages: Message[]; meId: string; onSent: (m: Message) => void; staff?: boolean }) {
  const id = useId();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!body.trim()) {
      setError("Write a message first.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const m = await api.requests.message(requestId, body.trim());
      onSent(m);
      setBody("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      {messages.length ? (
        <ol className="thread" aria-label="Messages">
          {messages.map((m) => (
            <li key={m.id} data-mine={m.author.id === meId}>
              <div className="thread__who">
                <strong>{m.author.id === meId ? "You" : m.author.name}</strong>
                {m.author.staff && m.author.id !== meId && <span>Parakletus team</span>}
                {staff && !m.author.staff && <span>Client</span>}
                <span>{formatDateTime(m.createdAt)}</span>
              </div>
              <p className="thread__body">{m.body}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="muted">{staff ? "No messages yet." : "No messages yet. Ask us anything about this request."}</p>
      )}
      <form onSubmit={send} className="field" style={{ maxWidth: 640 }}>
        <label htmlFor={`${id}-msg`}>{staff ? "Message the client" : "Message the team"}</label>
        <textarea
          id={`${id}-msg`}
          className="input"
          style={{ minHeight: 110 }}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
        />
        {error && (
          <span id={`${id}-err`} className="field-error" role="alert">
            {error}
          </span>
        )}
        <div>
          <button type="submit" className="btn btn--ink" disabled={busy}>
            {busy ? "Sending…" : "Send message"}
          </button>
        </div>
      </form>
    </div>
  );
}
