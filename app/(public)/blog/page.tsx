import { FileText } from "lucide-react";
import { Suspense } from "react";
import { ContentSkeleton } from "@/components/layout/content-skeleton";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { GlassCard } from "@/components/ui/glass-card";
import { BlogExplorer } from "@/features/blog/blog-explorer";
import { PageHeader } from "@/features/shared/page-header";
import { portfolioService } from "@/services";

export const metadata = (async () => {
  const posts = await portfolioService.getPosts();
  const firstPost = posts?.[0];
  return {
    title: "Blog",
    description:
      "Articles and notes by Abhishek Dhiman on frontend, backend, and web development.",
    openGraph: {
      title: firstPost ? firstPost.title : "Blog",
      description: firstPost ? firstPost.excerpt : "Articles and notes by Abhishek Dhiman on frontend, backend, and web development.",
      images: [
        {
          url: `${process.env.NEXT_PUBLIC_SITE_URL || "https://abhishekdhiman.com"}/placeholder-blog.jpg`,
          width: 1200,
          height: 630,
        }
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: firstPost ? firstPost.title : "Blog",
    },
  };
})();

async function BlogContent() {
  const posts = await portfolioService.getPosts();

  if (posts.length === 0) {
    return (
      <GlassCard tilt={4}>
        <EmptyState
          icon={FileText}
          title="No posts yet"
          description="New articles will appear here when they are published."
        />
      </GlassCard>
    );
  }

  return <BlogExplorer posts={posts} />;
}

export default function BlogPage() {
  return (
    <>
      <PageHeader
        eyebrow="Blog"
        title="Notes on building for the web"
        description="Thoughts on frontend, backend, and the craft of software development."
      />
      <Container className="py-14 lg:py-20">
        <Suspense fallback={<ContentSkeleton cards={3} />}>
          <BlogContent />
        </Suspense>
      </Container>
    </>
  );
}
