"use client";

import Script from "next/script";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  CONTACT_ERROR_MESSAGE,
  CONTACT_LIMITS,
  ENQUIRY_OPTIONS,
  initialForm,
  RECAPTCHA_ACTION,
  validateEmail,
} from "@/constants";
import { getRecaptchaToken, RECAPTCHA_SITE_KEY } from "@/lib/recaptchaClient";
import type { ContactDetails } from "@/types";
import { submitContactForm } from "./serveractions";

export default function Contact() {
  const [form, setForm] = useState<ContactDetails>(initialForm);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(form.email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setIsSubmitting(true);
    try {
      const token = await getRecaptchaToken(RECAPTCHA_ACTION);
      const { success } = await submitContactForm(form, token);
      if (success) {
        setSubmitted(true);
        setForm(initialForm);
      } else {
        toast.error(CONTACT_ERROR_MESSAGE);
      }
    } catch {
      // Technical details are logged server-side; the visitor only sees a
      // friendly message, and their message stays in the form to retry.
      toast.error(CONTACT_ERROR_MESSAGE);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="contact">
      {RECAPTCHA_SITE_KEY && (
        <Script
          src={`https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}`}
          strategy="afterInteractive"
        />
      )}
      <header>
        <h1>Write to me</h1>
        <p>
          Tell me about a role, a project, or something you spotted while
          reading. You can also email{" "}
          <a href="mailto:ranj@ranjsidhu.dev">ranj@ranjsidhu.dev</a>.
        </p>
      </header>
      {submitted ? (
        <div className="letter letter-sent" role="status">
          <h2>Message sent!</h2>
          <p>Thanks for writing. I&apos;ll read it closely and reply soon.</p>
        </div>
      ) : (
        <form className="letter" onSubmit={handleSubmit} autoComplete="off">
          <p className="letter-hello" aria-hidden="true">
            Dear Ranj,
          </p>
          <div className="field">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              maxLength={CONTACT_LIMITS.name}
              type="text"
              required
              value={form.name}
              onChange={handleChange}
            />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              maxLength={CONTACT_LIMITS.email}
              type="text"
              inputMode="email"
              required
              value={form.email}
              onChange={handleChange}
            />
          </div>
          <div className="field field-wide">
            <label htmlFor="enquiryType">What&apos;s this about?</label>
            <select
              id="enquiryType"
              name="enquiryType"
              required
              value={form.enquiryType}
              onChange={handleChange}
            >
              {ENQUIRY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field field-wide">
            <label htmlFor="message">Message</label>
            <textarea
              id="message"
              name="message"
              maxLength={CONTACT_LIMITS.message}
              required
              rows={7}
              value={form.message}
              onChange={handleChange}
            />
          </div>
          <button
            className="button"
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? "Sending..." : "Send message"}
          </button>
        </form>
      )}
    </div>
  );
}
