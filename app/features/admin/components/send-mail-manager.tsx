"use client";

import { Mail, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Field } from "@/components/admin/form-field";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { adminErrorMessage } from "@/features/admin/lib/list-query";
import { adminApi } from "@/lib/admin-api-client";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SendMailManager() {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{
    to?: string;
    subject?: string;
    message?: string;
  }>({});
  const [sending, setSending] = useState(false);

  function validate() {
    const next: typeof errors = {};
    if (!emailPattern.test(to.trim())) {
      next.to = "Please enter a valid email address.";
    }
    if (subject.trim().length < 2) {
      next.subject = "Subject must be at least 2 characters.";
    }
    if (message.trim().length < 1) {
      next.message = "Message is required.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;

    setSending(true);
    try {
      await adminApi<{ message: string }>("/admin/mail/send", {
        method: "POST",
        body: {
          to: to.trim().toLowerCase(),
          subject: subject.trim(),
          message: message.trim(),
        },
      });
      toast.success("Mail sent successfully.");
      setTo("");
      setSubject("");
      setMessage("");
      setErrors({});
    } catch (error) {
      toast.error(adminErrorMessage(error, "The mail could not be sent."));
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Send Mail"
        description="Send an email to any recipient directly from the dashboard."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <GlassCard contentClassName="p-6" tilt={4}>
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <Field label="Recipient email" htmlFor="mail-to" error={errors.to}>
              <Input
                id="mail-to"
                type="email"
                value={to}
                onChange={(event) => {
                  setTo(event.target.value);
                  setErrors((current) => ({ ...current, to: undefined }));
                }}
                placeholder="recipient@example.com"
                disabled={sending}
                aria-invalid={Boolean(errors.to)}
              />
            </Field>

            <Field label="Subject" htmlFor="mail-subject" error={errors.subject}>
              <Input
                id="mail-subject"
                value={subject}
                onChange={(event) => {
                  setSubject(event.target.value);
                  setErrors((current) => ({ ...current, subject: undefined }));
                }}
                placeholder="Subject of your email"
                disabled={sending}
                aria-invalid={Boolean(errors.subject)}
              />
            </Field>

            <Field label="Message" htmlFor="mail-message" error={errors.message}>
              <Textarea
                id="mail-message"
                rows={8}
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  setErrors((current) => ({ ...current, message: undefined }));
                }}
                placeholder="Write your message here..."
                disabled={sending}
                aria-invalid={Boolean(errors.message)}
              />
            </Field>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setTo("");
                  setSubject("");
                  setMessage("");
                  setErrors({});
                }}
                disabled={sending}
              >
                Clear
              </Button>
              <Button type="submit" variant="accent" disabled={sending}>
                {sending ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send aria-hidden="true" />
                    Send mail
                  </>
                )}
              </Button>
            </div>
          </form>
        </GlassCard>

        <GlassCard contentClassName="p-6" tilt={4}>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg border border-border bg-surface text-accent">
                <Mail aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 className="type-subsection-title text-foreground">Email delivery</h2>
                <p className="type-small text-muted-foreground">
                  Sent from your configured SMTP account.
                </p>
              </div>
            </div>
            <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
              <li className="rounded-lg border border-border bg-surface/60 p-3">
                Recipient can be any valid email address.
              </li>
              <li className="rounded-lg border border-border bg-surface/60 p-3">
                Subject and message are required.
              </li>
              <li className="rounded-lg border border-border bg-surface/60 p-3">
                Check spam folder if the recipient does not see the email.
              </li>
            </ul>
          </div>
        </GlassCard>
      </div>
    </>
  );
}