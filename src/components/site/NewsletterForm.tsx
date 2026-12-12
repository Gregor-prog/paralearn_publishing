"use client";

import { useId, useState, type FormEvent } from "react";

async function subscribeToNewsletter(email: string) {
  let response: Response;
  try {
    response = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
  } catch {
    throw new Error("You seem to be offline. Check your connection and try again.");
  }
  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || "We couldn't add you just now. Please try again in a minute.");
  }
}

/** Newsletter signup. Posts to /api/subscribe so the Brevo key never reaches the browser. */
export default function NewsletterForm({ buttonClass = "btn btn--paper" }: { buttonClass?: string }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("sending");
    try {
      await subscribeToNewsletter(email.trim());
      setStatus("done");
      setMessage("You're on the list. A welcome note is on its way to your inbox.");
      setEmail("");
    } catch (err) {
      setStatus("error");
      setMessage((err as Error).message || "We couldn't add you just now. Please try again in a minute.");
    }
  };

  return (
    <form onSubmit={onSubmit}>
      <div className="signup">
        <label htmlFor={`${id}-email`} className="sr-only">Email address</label>
        <input
          id={`${id}-email`}
          className="input"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={status === "sending"}
        />
        <button type="submit" className={buttonClass} disabled={status === "sending"}>
          {status === "sending" ? "Adding you…" : "Subscribe"}
        </button>
      </div>
      <p className={`signup-msg ${status === "error" ? "signup-msg--error" : ""}`} role="status" aria-live="polite" style={{ minHeight: "1.4em" }}>
        {status === "done" || status === "error" ? message : ""}
      </p>
    </form>
  );
}
