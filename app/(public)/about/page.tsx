import type { Metadata } from "next";
import { Suspense } from "react";
import { ContentSkeleton } from "@/components/layout/content-skeleton";
import { Container } from "@/components/ui/container";
import { AboutContent } from "@/features/about/about-content";
import { PageHeader } from "@/features/shared/page-header";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about Abhishek Dhiman, a Full Stack Developer: background, interests, and goals.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="Building for the web, from interface to database"
        description="My background, development interests, and goals as a Full Stack Developer."
      />
      <Container className="py-16 lg:py-20">
        <Suspense fallback={<ContentSkeleton cards={2} />}>
          <AboutContent />
        </Suspense>
      </Container>
    </>
  );
}
