import type { Metadata } from "next";
import { SettingsManager } from "@/features/admin/components/settings-manager";

export const metadata: Metadata = {
  title: "Settings",
};

export default function AdminSettingsPage() {
  return <SettingsManager />;
}
