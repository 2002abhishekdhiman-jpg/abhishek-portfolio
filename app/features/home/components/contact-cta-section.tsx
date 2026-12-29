import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { GlassCard } from "@/components/ui/glass-card";

export function ContactCtaSection() {
  return (
    <section className="border-t border-border py-20 lg:py-24">
      <Container>
        <GlassCard
          contentClassName="flex flex-col gap-8 p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:p-14"
          tilt={4}
        >
          <div className="flex max-w-xl flex-col gap-3">
            <p className="type-label flex items-center gap-2 text-accent">
              <span aria-hidden="true" className="h-px w-5 bg-accent" />
              Contact
            </p>
            <h2 className="type-section-title text-foreground">
              Have a project in mind? Let&apos;s build it together.
            </h2>
            <p className="type-body text-muted-foreground">
              Tell me what you are working on. I will reply as soon as I can.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Button asChild variant="accent" size="lg">
              <Link href="/contact">
                Get in touch
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/services">View services</Link>
            </Button>
          </div>
        </GlassCard>
      </Container>
    </section>
  );
}
