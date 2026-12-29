import type { Metadata } from "next";
import { AnalyticsManager } from "@/features/admin/components/analytics-manager";

export const metadata: Metadata = {
  title: "Analytics",
};

export default function AdminAnalyticsPage() {
  return <AnalyticsManager />;
}
