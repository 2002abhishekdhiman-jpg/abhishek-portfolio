import type { Metadata } from "next";
import { ProjectsManager } from "@/features/admin/components/projects-manager";

export const metadata: Metadata = {
  title: "Projects",
};

export default function AdminProjectsPage() {
  return <ProjectsManager />;
}
