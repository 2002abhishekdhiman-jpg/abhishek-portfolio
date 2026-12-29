import type { Metadata } from "next";
import { ExperienceManager } from "@/features/admin/components/experience-manager";

export const metadata: Metadata = {
  title: "Experience",
};

export default function AdminExperiencePage() {
  return <ExperienceManager />;
}
