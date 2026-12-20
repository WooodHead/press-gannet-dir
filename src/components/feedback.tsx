import { useState, type FormEvent } from "react";
import type { Messages } from "../lib/i18n/en";
import type { SiteLocale } from "../lib/i18n-prefix-seo";
import { trackEvent } from "../lib/telemetry";

export function FeedbackForm({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "err">("idle");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (message.trim().length < 5) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: crypto.randomUUID(),
          message: message.trim(),
          email: email.trim(),
          locale,
          category: "other",
          website: "",
        }),
      });
      if (res.ok) {
        setStatus("sent");
        setMessage("");
        trackEvent("feedback_sent");
      } else {
        setStatus("err");
      }
    } catch {
      setStatus("err");
    }
  }

  return (
    <form className="pg-form" onSubmit={onSubmit}>
      <div className="pg-field">
        <label htmlFor="pg-fb-msg">{t.feedbackMessage}</label>
        <textarea
          id="pg-fb-msg"
          rows={5}
          required
          minLength={5}
          maxLength={2500}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>
      <div className="pg-field">
        <label htmlFor="pg-fb-email">{t.feedbackEmail}</label>
        <input id="pg-fb-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <button className="pg-btn pg-btn-primary" type="submit" disabled={status === "sending"}>
          {t.feedbackSend}
        </button>
      </div>
      {status === "sent" && <p className="pg-ok">{t.feedbackSent}</p>}
      {status === "err" && <p className="pg-alert">Unable to send right now. Please try again later.</p>}
    </form>
  );
}
