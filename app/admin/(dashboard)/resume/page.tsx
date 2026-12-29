import type { Metadata } from "next";
import { ResumeManager } from "@/features/admin/components/resume-manager";

export const metadata: Metadata = {
  title: "Resume",
};

export default function AdminResumePage() {
  return <ResumeManager />;
}
