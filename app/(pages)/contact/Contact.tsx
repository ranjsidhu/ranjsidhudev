"use client";

import Script from "next/script";
import { useState } from "react";
import toast from "react-hot-toast";
import { PillarBox, Socials } from "@/components";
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
    <div className="post-room">
      {RECAPTCHA_SITE_KEY && (
        <Script
          src={`https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}`}
          strategy="afterInteractive"
        />
      )}
      <header className="post-head">
        <h1>Send me a postcard</h1>
        <p>
          A project, a job, or just a hello. I reply within 24 hours. You can
          also write to{" "}
          <a href="mailto:ranj@ranjsidhu.dev">ranj@ranjsidhu.dev</a>.
        </p>
      </header>

      <div className="post-desk">
        {submitted ? (
          <div className="postcard postcard-sent" role="status">
            <h2>Message sent!</h2>
            <p>
              It&apos;s in the box. Thanks for writing, I&apos;ll get back to
              you soon.
            </p>
          </div>
        ) : (
          <form
            className="postcard"
            onSubmit={handleSubmit}
            autoComplete="off"
            data-sending={isSubmitting}
          >
            <div className="postcard-message">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                maxLength={CONTACT_LIMITS.message}
                required
                rows={8}
                value={form.message}
                onChange={handleChange}
                placeholder="Dear Ranj,"
              />
            </div>
            <div className="postcard-address">
              <svg className="stamp" viewBox="0 0 90 108" aria-hidden="true">
                <path fill="#fff" d="M0 0h90v108H0Z" />
                <path fill="var(--facade)" d="M8 8h74v92H8Z" />
                <path
                  fill="#fff3dc"
                  d="M24 100V44h42v56H52V84H38v16ZM30 44V30h30v14Z"
                />
                <path
                  fill="var(--facade)"
                  d="M31 52h8v8h-8ZM51 52h8v8h-8ZM31 67h8v8h-8ZM51 67h8v8h-8Z"
                />
              </svg>
              <div>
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
              <div>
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
              <div>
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
              <button
                type="submit"
                className="btn btn-ink"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
              >
                {isSubmitting ? "Posting..." : "Send message"}
              </button>
            </div>
          </form>
        )}
        <PillarBox />
      </div>

      <section className="post-elsewhere" aria-labelledby="elsewhere-title">
        <h2 id="elsewhere-title">Or find me here</h2>
        <Socials />
      </section>
    </div>
  );
}
