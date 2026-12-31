import type { Metadata } from "next";
import { CertificationManager } from "@/features/admin/components/certification-manager";

export const metadata: Metadata = {
  title: "Certification",
};

export default function AdminCertificationPage() {
  return <CertificationManager />;
}
