import type { Metadata } from "next";
import { MessagesManager } from "@/features/admin/components/messages-manager";

export const metadata: Metadata = {
  title: "Messages",
};

export default function AdminMessagesPage() {
  return <MessagesManager />;
}
