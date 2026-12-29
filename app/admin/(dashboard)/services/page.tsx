import type { Metadata } from "next";
import { ServicesManager } from "@/features/admin/components/services-manager";

export const metadata: Metadata = {
  title: "Services",
};

export default function AdminServicesPage() {
  return <ServicesManager />;
}
