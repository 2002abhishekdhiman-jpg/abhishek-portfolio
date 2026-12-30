import type { Metadata } from "next";
import { SendMailManager } from "@/features/admin/components/send-mail-manager";

export const metadata: Metadata = {
  title: "Send Mail",
};

export default function AdminSendMailPage() {
  return <SendMailManager />;
}