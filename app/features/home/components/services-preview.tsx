import { ArrowUpRight, Wrench } from "lucide-react";
import Link from "next/link";
import { ServiceIcon } from "@/features/services/service-icon";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { GlassCard } from "@/components/ui/glass-card";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Service } from "@/types/portfolio";

export function ServicesPreview({ services }: { services: Service[] }) {
  return (
    <section className="py-20 lg:py-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          eyebrow="Services"
          title="How I can help"
          description="From a single interface to a complete web application."
          actions={
            <Button asChild variant="outline">
              <Link href="/services">
                All services
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </Button>
          }
        />

        {services.length === 0 ? (
          <GlassCard tilt={4}>
            <EmptyState
              icon={Wrench}
              title="Services are coming soon"
              description="Service details will appear here once they are added."
            />
          </GlassCard>
        ) : (
        <div className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 3).map((service) => (
            <GlassCard
              key={service.slug}
              contentClassName="flex flex-col gap-4 p-6 lg:p-8"
              tilt={4}
            >
              <span className="flex size-10 items-center justify-center rounded-lg border border-border bg-secondary text-accent">
                <ServiceIcon name={service.icon} className="size-5" />
              </span>
              <h3 className="type-subsection-title text-foreground">
                {service.title}
              </h3>
              <p className="type-small text-muted-foreground">
                {service.description}
              </p>
              <Link
                href={`/services#${service.slug}`}
                className="type-button mt-auto inline-flex items-center gap-1.5 rounded-sm text-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Learn more
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </GlassCard>
          ))}
        </div>
        )}
      </Container>
    </section>
  );
}
