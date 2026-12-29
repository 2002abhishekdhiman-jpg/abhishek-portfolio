import type { Metadata } from "next";
import { Suspense } from "react";
import { HomeSkeleton } from "@/components/layout/content-skeleton";
import { HomeContent } from "@/features/home/components/home-content";

export const metadata: Metadata = {
  title: {
    absolute: "Abhishek Dhiman | Full Stack Developer",
  },
  description:
    "Portfolio of Abhishek Dhiman, a Full Stack Developer. Projects, skills, services, and writing.",
};

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
