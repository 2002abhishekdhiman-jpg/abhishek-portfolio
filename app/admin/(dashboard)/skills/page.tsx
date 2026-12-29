import type { Metadata } from "next";
import { SkillsManager } from "@/features/admin/components/skills-manager";

export const metadata: Metadata = {
  title: "Skills",
};

export default function AdminSkillsPage() {
  return <SkillsManager />;
}
