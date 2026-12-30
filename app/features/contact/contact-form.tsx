"use client";

import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { GlossySliderButton } from "@/components/ui/glossy-slider-button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { httpContactService } from "@/services/contact-service";
import type { ContactFieldErrors, ContactPayload } from "@/types/portfolio";

type Status = "idle" | "submitting" | "success" | "error";

const initialValues: ContactPayload = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: ContactPayload): ContactFieldErrors {
  const errors: ContactFieldErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Please enter your name.";
  }
  if (!emailPattern.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (values.subject.trim().length < 3) {
    errors.subject = "Please enter a subject.";
  }
  if (values.message.trim().length < 10) {
    errors.message = "Please enter at least 10 characters.";
  }

  return errors;
}

export function ContactForm() {
  const [values, setValues] = useState<ContactPayload>(initialValues);
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const submitting = status === "submitting";

  function updateField(field: keyof ContactPayload, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStatus("idle");
      return;
    }

    setStatus("submitting");
    setErrorMessage("");

    try {
      await httpContactService.sendMessage({
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
      });

      setValues(initialValues);
      setStatus("success");
      toast.success("Message sent");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "The message could not be sent right now. Please try again later.";
      setErrorMessage(message);
      setStatus("error");
      toast.error("Message not sent");
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-4 rounded-xl border border-success/30 bg-success/5 p-6 sm:p-8"
      >
        <span className="flex size-11 items-center justify-center rounded-full border border-success/30 bg-surface text-success">
          <CheckCircle2 aria-hidden="true" className="size-5" />
        </span>
        <div className="flex flex-col gap-1">
          <h2 className="type-subsection-title text-foreground">Message sent</h2>
          <p className="type-small text-muted-foreground">
            Thank you for reaching out. I will reply as soon as I can.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setStatus("idle");
            setErrorMessage("");
          }}
        >
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-6 sm:p-8"
    >
      {status === "error" ? (
        <div
          role="alert"
          className="type-small flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-destructive"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0"
          />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="contact-name" className="type-label text-foreground">
            Name
          </label>
          <Input
            id="contact-name"
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            placeholder="Your name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            disabled={submitting}
          />
          {errors.name ? (
            <p id="contact-name-error" className="type-small text-destructive">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="contact-email" className="type-label text-foreground">
            Email
          </label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            disabled={submitting}
          />
          {errors.email ? (
            <p id="contact-email-error" className="type-small text-destructive">
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="contact-subject" className="type-label text-foreground">
          Subject
        </label>
        <Input
          id="contact-subject"
          name="subject"
          value={values.subject}
          onChange={(event) => updateField("subject", event.target.value)}
          placeholder="What is this about?"
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={
            errors.subject ? "contact-subject-error" : undefined
          }
          disabled={submitting}
        />
        {errors.subject ? (
          <p id="contact-subject-error" className="type-small text-destructive">
            {errors.subject}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="contact-message"
            className="type-label text-foreground"
          >
            Message
          </label>
          <span className="type-small text-muted-foreground">
            {values.message.length}/2000
          </span>
        </div>
        <Textarea
          id="contact-message"
          name="message"
          rows={6}
          maxLength={2000}
          value={values.message}
          onChange={(event) => updateField("message", event.target.value)}
          placeholder="Tell me about your project or question."
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? "contact-message-error" : undefined
          }
          disabled={submitting}
        />
        {errors.message ? (
          <p id="contact-message-error" className="type-small text-destructive">
            {errors.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="type-small text-muted-foreground">
          All fields are required.
        </p>
        <GlossySliderButton
          type="submit"
          variant="accent"
          disabled={submitting}
          icon={
            submitting ? (
              <Spinner size="sm" label="Sending message" className="text-current" />
            ) : (
              <Send />
            )
          }
        >
          {submitting ? "Sending..." : "Send message"}
        </GlossySliderButton>
      </div>
    </form>
  );
}
