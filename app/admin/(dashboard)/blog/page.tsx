import type { Metadata } from "next";
import { BlogManager } from "@/features/admin/components/blog-manager";

export const metadata: Metadata = {
  title: "Blog",
};

export default function AdminBlogPage() {
  return <BlogManager />;
}
