import { ArrowUpRight, FileText } from "lucide-react";
import Link from "next/link";
import { PostCard } from "@/features/blog/post-card";
import { SampleNotice } from "@/features/shared/sample-notice";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { GlassCard } from "@/components/ui/glass-card";
import { SectionHeading } from "@/components/ui/section-heading";
import type { BlogPost } from "@/types/portfolio";

export function BlogPreview({ posts }: { posts: BlogPost[] }) {
  const hasSamples = posts.some((post) => post.isDemo);

  return (
    <section className="border-t border-border bg-surface/30 py-20 lg:py-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          eyebrow="Writing"
          title="Latest from the blog"
          description="Notes on frontend, backend, and building for the web."
          actions={
            <Button asChild variant="outline">
              <Link href="/blog">
                All posts
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </Button>
          }
        />

        {hasSamples ? (
          <SampleNotice>
            These posts are clearly labelled samples. Real articles will come
            from the backend.
          </SampleNotice>
        ) : null}

        {posts.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        ) : (
          <GlassCard tilt={4}>
            <EmptyState
              icon={FileText}
              title="No posts yet"
              description="New articles will appear here when they are published."
            />
          </GlassCard>
        )}
      </Container>
    </section>
  );
}
