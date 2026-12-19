"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  buildWhatsAppUrl,
  CONTACT_TOPICS,
  SITE_CONFIG,
  type ContactTopic,
} from "@/data/site";

interface FieldErrors {
  name?: string;
  topic?: string;
  message?: string;
}

type SubmitState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success"; message: string }
  | { status: "error"; message: string; fallbackWhatsAppUrl: string };

interface ContactApiResponse {
  ok?: boolean;
  message?: string;
  error?: string;
  fieldErrors?: FieldErrors;
}

export function ContactForm() {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState<ContactTopic | "">(CONTACT_TOPICS[0]);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>({
    status: "idle",
  });

  const nameRef = useRef<HTMLInputElement>(null);
  const topicRef = useRef<HTMLSelectElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    const trimmedName = name.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      next.name = "Please enter your name.";
    } else if (trimmedName.length < 2) {
      next.name = "Please enter at least 2 characters.";
    }

    if (!topic) {
      next.topic = "Please choose a topic.";
    }

    if (!trimmedMessage) {
      next.message = "Please write a short message so we know how to help.";
    } else if (trimmedMessage.length < 10) {
      next.message =
        "Please add a little more detail (at least 10 characters).";
    }

    return next;
  };

  const focusFirstError = (fieldErrors: FieldErrors) => {
    if (fieldErrors.name) {
      nameRef.current?.focus();
    } else if (fieldErrors.topic) {
      topicRef.current?.focus();
    } else if (fieldErrors.message) {
      messageRef.current?.focus();
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitState.status === "submitting") return;

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setSubmitState({ status: "idle" });
      focusFirstError(nextErrors);
      return;
    }

    setErrors({});
    setSubmitState({ status: "submitting" });

    const fallbackWhatsAppUrl = buildWhatsAppUrl(
      `Hello ${SITE_CONFIG.brandName}! I am ${name.trim()}. Topic: ${topic}. ${message.trim()}`,
    );

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          topic,
          message: message.trim(),
          website,
        }),
      });

      const payload = (await response
        .json()
        .catch(() => ({}))) as ContactApiResponse;

      if (!response.ok || !payload.ok) {
        if (payload.fieldErrors) {
          setErrors(payload.fieldErrors);
          focusFirstError(payload.fieldErrors);
        }
        setSubmitState({
          status: "error",
          message:
            payload.error ||
            "We could not send your message right now. Please try again or reach us on WhatsApp.",
          fallbackWhatsAppUrl,
        });
        return;
      }

      setName("");
      setTopic(CONTACT_TOPICS[0]);
      setMessage("");
      setWebsite("");
      setSubmitState({
        status: "success",
        message:
          payload.message ||
          "Message sent! Thank you — we will reply to you personally soon.",
      });
    } catch {
      setSubmitState({
        status: "error",
        message:
          "Network error while sending your message. Please try again or reach us on WhatsApp.",
        fallbackWhatsAppUrl,
      });
    }
  };

  const isSubmitting = submitState.status === "submitting";

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="relative bg-white p-8 shadow-[0_50px_70px_-50px_rgba(57,40,32,0.45)] md:p-12"
    >
      <h2 className="mb-2 font-heading text-[40px] font-normal leading-[1.05] text-cocoa">
        Send a message
      </h2>
      <p className="mb-8 font-body text-[15px] font-normal leading-[1.6] text-cocoa-muted">
        Write to us directly and the maker will reply personally.
      </p>

      {/* Honeypot field — hidden from humans, traps automated bots */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      {/* Name */}
      <div className="mb-7">
        <label
          htmlFor="contact-name"
          className="mb-1 block font-body text-[11px] font-semibold leading-none tracking-[0.18em] uppercase text-terracotta-hover"
        >
          Your name
        </label>
        <input
          ref={nameRef}
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={100}
          disabled={isSubmitting}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (errors.name) {
              setErrors((prev) => ({ ...prev, name: undefined }));
            }
          }}
          placeholder="Nimali"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          className={`block w-full rounded-none border-0 border-b bg-transparent pt-3 pb-3.5 font-body text-[17px] leading-[1.4] text-cocoa transition-[border-color,box-shadow] duration-300 placeholder:text-sand-placeholder focus:outline-none disabled:opacity-60 ${
            errors.name
              ? "border-terracotta shadow-[0_1px_0_var(--terracotta)]"
              : "border-sand focus:border-terracotta focus:shadow-[0_1px_0_var(--terracotta)]"
          }`}
        />
        {errors.name && (
          <p
            id="contact-name-error"
            role="alert"
            className="mt-2 mb-0 font-body text-[13px] font-medium text-terracotta-hover"
          >
            {errors.name}
          </p>
        )}
      </div>

      {/* Topic dropdown */}
      <div className="mb-7">
        <label
          htmlFor="contact-topic"
          className="mb-1 block font-body text-[11px] font-semibold leading-none tracking-[0.18em] uppercase text-terracotta-hover"
        >
          What is it about?
        </label>
        <div className="relative">
          <select
            ref={topicRef}
            id="contact-topic"
            name="topic"
            disabled={isSubmitting}
            value={topic}
            onChange={(event) => {
              setTopic(event.target.value as ContactTopic | "");
              if (errors.topic) {
                setErrors((prev) => ({ ...prev, topic: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.topic)}
            aria-describedby={errors.topic ? "contact-topic-error" : undefined}
            className={`block w-full cursor-pointer appearance-none rounded-none border-0 border-b bg-transparent pt-3 pr-9 pb-3.5 font-body text-[17px] leading-[1.4] text-cocoa transition-[border-color,box-shadow] duration-300 focus:outline-none disabled:opacity-60 ${
              errors.topic
                ? "border-terracotta shadow-[0_1px_0_var(--terracotta)]"
                : "border-sand focus:border-terracotta focus:shadow-[0_1px_0_var(--terracotta)]"
            }`}
          >
            <option value="">Choose a topic</option>
            {CONTACT_TOPICS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-1 -translate-y-1/2 text-cocoa-muted"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>
        {errors.topic && (
          <p
            id="contact-topic-error"
            role="alert"
            className="mt-2 mb-0 font-body text-[13px] font-medium text-terracotta-hover"
          >
            {errors.topic}
          </p>
        )}
      </div>

      {/* Message */}
      <div className="mb-8">
        <label
          htmlFor="contact-message"
          className="mb-1 block font-body text-[11px] font-semibold leading-none tracking-[0.18em] uppercase text-terracotta-hover"
        >
          Message
        </label>
        <textarea
          ref={messageRef}
          id="contact-message"
          name="message"
          rows={4}
          maxLength={2000}
          disabled={isSubmitting}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            if (errors.message) {
              setErrors((prev) => ({ ...prev, message: undefined }));
            }
          }}
          placeholder="Tell us about the piece, size or colour you have in mind"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? "contact-message-error" : undefined
          }
          className={`block min-h-[110px] w-full resize-y rounded-none border-0 border-b bg-transparent pt-3 pb-3.5 font-body text-[17px] leading-[1.4] text-cocoa transition-[border-color,box-shadow] duration-300 placeholder:text-sand-placeholder focus:outline-none disabled:opacity-60 ${
            errors.message
              ? "border-terracotta shadow-[0_1px_0_var(--terracotta)]"
              : "border-sand focus:border-terracotta focus:shadow-[0_1px_0_var(--terracotta)]"
          }`}
        />
        {errors.message && (
          <p
            id="contact-message-error"
            role="alert"
            className="mt-2 mb-0 font-body text-[13px] font-medium text-terracotta-hover"
          >
            {errors.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-3 border border-terracotta bg-terracotta px-8 font-body text-[13px] font-semibold leading-none tracking-[0.14em] uppercase text-white transition-colors duration-300 hover:border-terracotta-hover hover:bg-terracotta-hover disabled:cursor-wait disabled:opacity-65"
      >
        {isSubmitting ? "Sending message…" : "Send message"}
      </button>

      {submitState.status === "error" && (
        <div
          role="alert"
          className="mt-5 border border-terracotta/40 bg-ivory px-4 py-3.5 font-body text-[13px] leading-[1.6] text-terracotta-hover"
        >
          <p className="m-0 font-medium">{submitState.message}</p>
          <a
            href={submitState.fallbackWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block border-b border-cocoa font-semibold tracking-[0.08em] uppercase text-cocoa hover:border-terracotta hover:text-terracotta"
          >
            Send via WhatsApp instead →
          </a>
        </div>
      )}

      {submitState.status === "success" && (
        <p
          role="status"
          aria-live="polite"
          className="mt-5 mb-0 border border-olive/35 bg-ivory px-4 py-3.5 font-body text-[14px] font-medium leading-[1.6] text-olive"
        >
          {submitState.message}
        </p>
      )}
    </form>
  );
}
