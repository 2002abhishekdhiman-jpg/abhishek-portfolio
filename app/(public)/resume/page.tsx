import type { Metadata } from "next";
import { Download, ExternalLink, FileText } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ContentSkeleton } from "@/components/layout/content-skeleton";
import { Button } from "@/components/ui/button";
import { GlossySliderButton } from "@/components/ui/glossy-slider-button";
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GlassCard } from "@/components/ui/glass-card";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/features/shared/page-header";
import { portfolioService } from "@/services";

export const metadata: Metadata = {
  title: "Resume",
  description: "Resume of Abhishek Dhiman, Full Stack Developer.",
};

const resumeSections = [
  "Professional summary",
  "Work experience",
  "Education",
  "Technical skills",
  "Selected projects",
];

async function ResumeContent() {
  const resume = await portfolioService.getResume();
  const downloadAvailable = resume.available && Boolean(resume.fileUrl);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      {downloadAvailable && resume.fileUrl ? (
        <GlassCard contentClassName="flex flex-col justify-between gap-6 p-6 sm:p-8" tilt={6}>
          <div className="flex flex-col gap-3">
            <span className="flex size-11 items-center justify-center rounded-lg border border-border bg-secondary text-accent">
              <FileText aria-hidden="true" className="size-5" />
            </span>
            <h2 className="type-section-title text-foreground">
              Download my resume
            </h2>
            <p className="type-body text-muted-foreground">
              View or download the latest PDF version of my resume.
            </p>
            {resume.updatedAt ? (
              <p className="type-small text-muted-foreground">
                Last updated: {resume.updatedAt}
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-3">
            <GlossySliderButton
              href={resume.downloadUrl ?? resume.fileUrl}
              download
              variant="accent"
              size="lg"
              icon={<Download />}
            >
              Download PDF resume
            </GlossySliderButton>
            <Button asChild variant="outline" size="lg">
              <a href={resume.fileUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink aria-hidden="true" className="size-4" />
                Preview resume
              </a>
            </Button>
          </div>
        </GlassCard>
      ) : (
        <EmptyState
          icon={FileText}
          title="Resume PDF is not available yet"
          description="A verified PDF resume has not been added to the portfolio. It will be available here once the file is provided."
          action={
            <Button asChild variant="outline">
              <Link href="/contact">Contact me</Link>
            </Button>
          }
        />
      )}

      <GlassCard tilt={6}>
        <CardHeader>
          <CardTitle>What the resume includes</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-col gap-3">
            {resumeSections.map((section) => (
              <li
                key={section}
                className="type-small flex items-center gap-2.5 rounded-lg border border-border bg-background/40 px-3.5 py-2.5 text-foreground"
              >
                <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                {section}
              </li>
            ))}
          </ul>
        </CardContent>
      </GlassCard>
    </div>
  );
}

export default function ResumePage() {
  return (
    <>
      <PageHeader
        eyebrow="Resume"
        title="Resume"
        description="A clear summary of my experience, skills, and projects."
      />
      <Container className="py-14 lg:py-20">
        <Suspense fallback={<ContentSkeleton cards={2} />}>
          <ResumeContent />
        </Suspense>
      </Container>
    </>
  );
}
