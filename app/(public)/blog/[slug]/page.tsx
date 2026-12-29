import type { Metadata } from "next";
import { ArrowLeft, Clock } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/features/blog/post-card";
import { PostContent } from "@/features/blog/post-content";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GlassCard } from "@/components/ui/glass-card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { portfolioService } from "@/services";
import { formatDate, getReadingTime } from "@/utils/format";
import { BlogPostStructuredData } from "@/components/structured-data";

export async function generateMetadata({
  params,
}: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;

  try {
    const post = await portfolioService.getPostBySlug(slug);
    if (!post) {
      return { title: "Post not found" };
    }
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://abhishekdhiman.com";
    return {
      title: post.title,
      description: post.excerpt,
      openGraph: {
        title: post.title,
        description: post.excerpt,
        type: "article",
        publishedTime: post.publishedAt,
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
        title: post.title,
        description: post.excerpt,
      },
      alternates: {
        canonical: `${siteUrl}/blog/${slug}`,
      },
    };
  } catch {
    return { title: "Blog post" };
  }
}

export default async function BlogPostPage({
  params,
}: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const [post, posts, profile] = await Promise.all([
    portfolioService.getPostBySlug(slug),
    portfolioService.getPosts(),
    portfolioService.getProfile(),
  ]);

  if (!post) {
    notFound();
  }

  const related = posts
    .filter((item) => item.slug !== post.slug)
    .filter(
      (item) =>
        item.category === post.category ||
        item.tags.some((tag) => post.tags.includes(tag)),
    )
    .slice(0, 2);

  const readingTime = getReadingTime(post.content);

  return (
    <>
      <BlogPostStructuredData
        title={post.title}
        description={post.excerpt}
        publishedAt={post.publishedAt}
        authorName={profile.name}
        authorUrl={`${process.env.NEXT_PUBLIC_SITE_URL || "https://abhishekdhiman.com"}/about`}
      />
      <section className="border-b border-border bg-surface/30">
        <Container className="flex flex-col gap-6 py-12 lg:py-16">
          <Link
            href="/blog"
            className="type-small inline-flex w-fit items-center gap-2 rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            All posts
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">{post.category}</Badge>
          </div>

          <h1 className="type-page-title max-w-3xl text-foreground">
            {post.title}
          </h1>
          <p className="type-body-lg max-w-2xl text-muted-foreground">
            {post.excerpt}
          </p>

          <div className="type-small flex flex-wrap items-center gap-x-4 gap-y-2 text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <Avatar name={profile.name} size="sm" />
              <span className="text-foreground">{profile.name}</span>
            </span>
            {post.publishedAt ? (
              <time dateTime={post.publishedAt}>
                {formatDate(post.publishedAt)}
              </time>
            ) : null}
            <span className="inline-flex items-center gap-1.5">
              <Clock aria-hidden="true" className="size-3.5" />
              {readingTime}
            </span>
          </div>
        </Container>
      </section>

      <Container className="flex flex-col gap-14 py-14 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <article className="flex min-w-0 flex-col gap-8">
            {post.content.length > 0 ? (
              <PostContent blocks={post.content} />
            ) : (
              <p className="type-body text-muted-foreground">
                This post has no content yet.
              </p>
            )}

            {post.tags.length > 0 ? (
              <ul className="flex flex-wrap gap-2" aria-label="Tags">
                {post.tags.map((tag) => (
                  <li key={tag}>
                    <Badge variant="outline">#{tag}</Badge>
                  </li>
                ))}
              </ul>
            ) : null}
          </article>

          <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
            <GlassCard tilt={6}>
              <CardHeader>
                <CardTitle>About the author</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <Avatar name={profile.name} size="lg" />
                  <div className="flex flex-col">
                    <p className="type-small font-medium text-foreground">
                      {profile.name}
                    </p>
                    <p className="type-small text-accent">{profile.title}</p>
                  </div>
                </div>
                {profile.shortBio ? (
                  <p className="type-small text-muted-foreground">
                    {profile.shortBio}
                  </p>
                ) : null}
                <Link
                  href="/about"
                  className="type-button inline-flex w-fit items-center gap-1.5 rounded-sm text-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  More about {profile.name.split(" ")[0]}
                </Link>
              </CardContent>
            </GlassCard>
          </aside>
        </div>

        {related.length > 0 ? (
          <section className="flex flex-col gap-8 border-t border-border pt-12">
            <SectionHeading eyebrow="Keep reading" title="Related posts" />
            <div className="grid gap-6 md:grid-cols-2">
              {related.map((item) => (
                <PostCard key={item.slug} post={item} />
              ))}
            </div>
          </section>
        ) : null}
      </Container>
    </>
  );
}
