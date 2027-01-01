import type { Metadata } from "next";
import { CheckCircle2, Wrench } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ContentSkeleton } from "@/components/layout/content-skeleton";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { GlassCard } from "@/components/ui/glass-card";
import { ContactCtaSection } from "@/features/home/components/contact-cta-section";
import { ServiceIcon } from "@/features/services/service-icon";
import { PageHeader } from "@/features/shared/page-header";
import { portfolioService } from "@/services";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Web development services by Abhishek Dhiman: full stack development, frontend, backend, API integration, optimization, and maintenance.",
};

async function ServicesContent() {
  const services = await portfolioService.getServices();

  if (services.length === 0) {
    return (
      <GlassCard tilt={4}>
        <EmptyState
          icon={Wrench}
          title="Services are coming soon"
          description="Service details will appear here once they are added."
        />
      </GlassCard>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {services.map((service, index) => (
        <GlassCard
          key={service.slug}
          id={service.slug}
          className="scroll-mt-24"
          contentClassName="flex flex-col gap-5 p-6 lg:p-8"
          tilt={4}
        >
          <div className="flex items-start justify-between gap-4">
            <span className="flex size-11 items-center justify-center rounded-lg border border-border bg-secondary text-accent">
              <ServiceIcon name={service.icon} className="size-5" />
            </span>
            <span className="type-label text-muted-foreground">
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="type-subsection-title text-foreground">
              {service.title}
            </h2>
            <p className="type-small text-muted-foreground">
              {service.description}
            </p>
          </div>

          {service.imageUrl && (
            <div className="mt-4 rounded-lg border border-border bg-secondary/40 overflow-hidden">
              <img
                src={service.imageUrl}
                alt={`${service.title} image`}
                className="h-48 w-full object-cover"
              />
            </div>
          )}

          <ul className="flex flex-col gap-2" aria-label={`${service.title} features`}>
            {service.features.map((feature) => (
              <li
                key={feature}
                className="type-small flex items-start gap-2 text-foreground"
              >
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-accent"
                />
                {feature}
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/contact">Discuss this service</Link>
            </Button>
          </div>
        </GlassCard>
      ))}
    </div>
  );
}

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="Services that help you ship"
        description="From a single page to a complete web application, here is how I can help."
      />
      <Container className="py-14 lg:py-20">
        <Suspense fallback={<ContentSkeleton cards={6} />}>
          <ServicesContent />
        </Suspense>
      </Container>
      <ContactCtaSection />
    </>
  );
}
