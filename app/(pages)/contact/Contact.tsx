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
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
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
        <h1>Get in touch</h1>
        <p>
          Tell me about a role, a project, or anything you&apos;re cleared to
          share. You can also email{" "}
          <a href="mailto:ranj@ranjsidhu.dev">ranj@ranjsidhu.dev</a>.
        </p>
      </header>
      {submitted ? (
        <div className="sent" role="status">
          <h2>Message sent!</h2>
          <p>Thanks for writing. I&apos;ll read it and reply soon.</p>
        </div>
      ) : (
        <form className="blanks" onSubmit={handleSubmit} autoComplete="off">
          <div className="blank">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              maxLength={CONTACT_LIMITS.name}
              type="text"
              placeholder="Who's asking?"
              required
              value={form.name}
              onChange={handleChange}
            />
          </div>
          <div className="blank">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              maxLength={CONTACT_LIMITS.email}
              type="text"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Where do I reply?"
              required
              value={form.email}
              onChange={handleChange}
            />
          </div>
          <fieldset className="blank">
            <legend>About</legend>
            <div className="choices">
              {ENQUIRY_OPTIONS.map(({ value, label }) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="enquiryType"
                    value={value}
                    checked={form.enquiryType === value}
                    onChange={handleChange}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="blank">
            <label htmlFor="message">Message</label>
            <textarea
              id="message"
              name="message"
              maxLength={CONTACT_LIMITS.message}
              placeholder="What do you need?"
              required
              rows={4}
              value={form.message}
              onChange={handleChange}
            />
          </div>
          <div className="blanks-end">
            <button
              className="button"
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? "Sending..." : "Send message"}
            </button>
            {/* Google allows its floating badge to be hidden if this is shown. */}
            <p>
              This form is protected by reCAPTCHA, and the Google{" "}
              <a href="https://policies.google.com/privacy">Privacy Policy</a>{" "}
              and <a href="https://policies.google.com/terms">Terms</a> apply.
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
