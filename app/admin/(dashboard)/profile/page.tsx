import type { Metadata } from "next";
import { ProfileManager } from "@/features/admin/components/profile-manager";

export const metadata: Metadata = {
  title: "Profile",
};

export default function AdminProfilePage() {
  return <ProfileManager />;
}
