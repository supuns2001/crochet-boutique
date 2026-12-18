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

export function ContactForm() {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState<ContactTopic | "">(CONTACT_TOPICS[0]);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [lastUrl, setLastUrl] = useState<string>("");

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
      next.message = "Please add a little more detail (at least 10 characters).";
    }

    return next;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.name) {
        nameRef.current?.focus();
      } else if (nextErrors.topic) {
        topicRef.current?.focus();
      } else if (nextErrors.message) {
        messageRef.current?.focus();
      }
      return;
    }

    setErrors({});
    const text = `Hello ${SITE_CONFIG.brandName}! I am ${name.trim()}. Topic: ${topic}. ${message.trim()}`;
    const whatsappUrl = buildWhatsAppUrl(text);
    setLastUrl(whatsappUrl);
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="bg-white p-8 shadow-[0_50px_70px_-50px_rgba(57,40,32,0.45)] md:p-12"
    >
      <h2 className="mb-2 font-heading text-[40px] font-normal leading-[1.05] text-cocoa">
        Send a message
      </h2>
      <p className="mb-8 font-body text-[15px] font-normal leading-[1.6] text-cocoa-muted">
        Your message opens in WhatsApp, ready to send.
      </p>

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
          className={`block w-full rounded-none border-0 border-b bg-transparent pt-3 pb-3.5 font-body text-[17px] leading-[1.4] text-cocoa transition-[border-color,box-shadow] duration-300 placeholder:text-sand-placeholder focus:outline-none ${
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
            value={topic}
            onChange={(event) => {
              setTopic(event.target.value as ContactTopic | "");
              if (errors.topic) {
                setErrors((prev) => ({ ...prev, topic: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.topic)}
            aria-describedby={errors.topic ? "contact-topic-error" : undefined}
            className={`block w-full cursor-pointer appearance-none rounded-none border-0 border-b bg-transparent pt-3 pr-9 pb-3.5 font-body text-[17px] leading-[1.4] text-cocoa transition-[border-color,box-shadow] duration-300 focus:outline-none ${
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
          className={`block min-h-[110px] w-full resize-y rounded-none border-0 border-b bg-transparent pt-3 pb-3.5 font-body text-[17px] leading-[1.4] text-cocoa transition-[border-color,box-shadow] duration-300 placeholder:text-sand-placeholder focus:outline-none ${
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
        className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-3 border border-terracotta bg-terracotta px-8 font-body text-[13px] font-semibold leading-none tracking-[0.14em] uppercase text-white transition-colors duration-300 hover:border-terracotta-hover hover:bg-terracotta-hover"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 1 1-4.3 15.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.8Zm-3 4.2c-.2 0-.5.1-.7.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4 1 2.9.8 3.4.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3l-1.9-.9c-.3-.1-.5-.1-.7.1l-.9 1.1c-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.8-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.5-.6.3-.5v-.5l-.9-2.1c-.2-.5-.4-.5-.6-.5H9Z" />
        </svg>
        Send via WhatsApp
      </button>

      {lastUrl && (
        <p
          role="status"
          aria-live="polite"
          className="mt-4 mb-0 text-center font-body text-[13px] leading-[1.6] text-cocoa-muted"
        >
          WhatsApp opened in a new tab.{" "}
          <a
            href={lastUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="border-b border-cocoa font-medium text-cocoa hover:border-terracotta hover:text-terracotta"
          >
            Open message again
          </a>
        </p>
      )}
    </form>
  );
}
