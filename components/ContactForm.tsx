"use client";

import React, { useState } from "react";
import { Send, Loader2, CheckCircle2, AlertCircle, ChevronDown } from "lucide-react";

const SUBJECT_OPTIONS = [
  "General Inquiry",
  "Technical Support",
  "Advertising",
  "Content Feedback",
] as const;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState<string>(SUBJECT_OPTIONS[0]);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setStatus("error");
      setFeedback("Please enter your name (2 to 100 characters).");
      return;
    }

    if (!trimmedEmail || trimmedEmail.length > 254 || !EMAIL_REGEX.test(trimmedEmail)) {
      setStatus("error");
      setFeedback("Please enter a valid email address.");
      return;
    }

    if (trimmedSubject.length < 2 || trimmedSubject.length > 120) {
      setStatus("error");
      setFeedback("Please select a valid subject.");
      return;
    }

    if (trimmedMessage.length < 10 || trimmedMessage.length > 5000) {
      setStatus("error");
      setFeedback("Please enter a message between 10 and 5000 characters.");
      return;
    }

    setStatus("submitting");
    setFeedback("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          subject: trimmedSubject,
          message: trimmedMessage,
          website,
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { success?: boolean; message?: string; error?: string }
        | null;

      if (!response.ok || !data?.success) {
        setStatus("error");
        setFeedback(
          data?.error || "Unable to send your message right now. Please try again later."
        );
        return;
      }

      setStatus("success");
      setFeedback(data.message || "Thank you! Your message has been sent.");
      setName("");
      setEmail("");
      setSubject(SUBJECT_OPTIONS[0]);
      setMessage("");
      setWebsite("");
    } catch {
      setStatus("error");
      setFeedback("Network error while sending your message. Please try again.");
    }
  }

  const isSubmitting = status === "submitting";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
      {/* Honeypot field hidden from users and assistive tech */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="contact-name"
            className="text-xs font-black uppercase text-muted-foreground px-2"
          >
            Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={100}
            disabled={isSubmitting}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            className="bg-background border border-border rounded-2xl px-5 py-3 text-sm focus:border-primary focus:outline-none disabled:opacity-60"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label
            htmlFor="contact-email"
            className="text-xs font-black uppercase text-muted-foreground px-2"
          >
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={254}
            disabled={isSubmitting}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="john@example.com"
            className="bg-background border border-border rounded-2xl px-5 py-3 text-sm focus:border-primary focus:outline-none disabled:opacity-60"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="contact-subject"
          className="text-xs font-black uppercase text-muted-foreground px-2"
        >
          Subject
        </label>
        <div className="relative">
          <select
            id="contact-subject"
            name="subject"
            disabled={isSubmitting}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full bg-background border border-border rounded-2xl px-5 py-3 pr-10 text-sm focus:border-primary focus:outline-none appearance-none disabled:opacity-60"
          >
            {SUBJECT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-muted-foreground pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="contact-message"
          className="text-xs font-black uppercase text-muted-foreground px-2"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          minLength={10}
          maxLength={5000}
          disabled={isSubmitting}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we help you?"
          className="bg-background border border-border rounded-2xl px-5 py-3 text-sm focus:border-primary focus:outline-none resize-none disabled:opacity-60"
        />
      </div>

      {status === "success" && feedback && (
        <div
          role="status"
          className="flex items-start gap-3 p-4 rounded-2xl bg-primary/10 border border-primary/30 text-sm text-foreground"
        >
          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <p className="font-medium">{feedback}</p>
        </div>
      )}

      {status === "error" && feedback && (
        <div
          role="alert"
          className="flex items-start gap-3 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-sm text-red-400"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p className="font-medium">{feedback}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="bg-primary text-primary-foreground font-black py-4 rounded-2xl flex items-center justify-center gap-2 hover:scale-[1.01] transition-transform shadow-[0_10px_30px_rgba(204,255,0,0.2)] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" /> SENDING...
          </>
        ) : (
          <>
            <Send className="h-5 w-5" /> SEND MESSAGE
          </>
        )}
      </button>
    </form>
  );
}
