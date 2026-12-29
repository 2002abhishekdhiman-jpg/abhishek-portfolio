import type { Metadata } from "next";
import { Mail, MessageSquare, Send } from "lucide-react";
import { ContactForm } from "@/features/contact/contact-form";
import { PageHeader } from "@/features/shared/page-header";
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GlassCard } from "@/components/ui/glass-card";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Abhishek Dhiman about projects, collaborations, or questions.",
};

const reasons = [
  {
    icon: MessageSquare,
    title: "Project inquiries",
    text: "Tell me about your idea, goals, and timeline.",
  },
  {
    icon: Send,
    title: "Collaboration",
    text: "Share a project or role where I can contribute.",
  },
  {
    icon: Mail,
    title: "Questions",
    text: "Ask about my work, skills, or services.",
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's talk"
        description="Have a question or a project in mind? Send a message and I will reply as soon as I can."
      />

      <Container className="grid gap-10 py-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 lg:py-20">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h2 className="type-section-title text-foreground">
              Start a conversation
            </h2>
            <p className="type-body text-muted-foreground">
              Use the form to send a message. Share a few details about what
              you need so I can give you a useful reply.
            </p>
          </div>

          <GlassCard tilt={6}>
            <CardHeader>
              <CardTitle>What I can help with</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              {reasons.map((reason) => {
                const Icon = reason.icon;
                return (
                  <div key={reason.title} className="flex gap-3.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-accent">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <h3 className="type-small font-medium text-foreground">
                        {reason.title}
                      </h3>
                      <p className="type-small text-muted-foreground">
                        {reason.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </GlassCard>
        </div>

        <ContactForm />
      </Container>
    </>
  );
}
