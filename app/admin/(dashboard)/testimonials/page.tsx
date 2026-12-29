import type { Metadata } from "next";
import { TestimonialsManager } from "@/features/admin/components/testimonials-manager";

export const metadata: Metadata = {
  title: "Testimonials",
};

export default function AdminTestimonialsPage() {
  return <TestimonialsManager />;
}
