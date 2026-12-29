import type { Metadata } from "next";
import { EducationManager } from "@/features/admin/components/education-manager";

export const metadata: Metadata = {
  title: "Education",
};

export default function AdminEducationPage() {
  return <EducationManager />;
}
