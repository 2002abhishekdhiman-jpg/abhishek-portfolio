import { ArrowUpRight, Clock } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GlassCard } from "@/components/ui/glass-card";
import type { BlogPost } from "@/types/portfolio";
import { formatDate, getReadingTime } from "@/utils/format";
import { cn } from "@/lib/utils";

export type PostCardProps = {
  post: BlogPost;
  className?: string;
};

export function PostCard({ post, className }: PostCardProps) {
  const readingTime = getReadingTime(post.content);

  return (
    <GlassCard
      className={cn("group", className)}
      contentClassName="flex h-full flex-col"
      tilt={6}
    >
      <CardHeader className="flex-1 gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">{post.category}</Badge>
          {post.isDemo ? <Badge variant="warning">Sample post</Badge> : null}
        </div>
        <CardTitle className="text-lg leading-snug">
          <Link
            href={`/blog/${post.slug}`}
            className="rounded-sm transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {post.title}
          </Link>
        </CardTitle>
        <p className="type-small line-clamp-3 text-muted-foreground">
          {post.excerpt}
        </p>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 border-t border-border pt-4">
        <div className="type-small flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
          <span aria-hidden="true" className="size-1 rounded-full bg-border" />
          <span className="inline-flex items-center gap-1.5">
            <Clock aria-hidden="true" className="size-3.5" />
            {readingTime}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
            {post.tags.map((tag) => (
              <li key={tag}>
                <Badge variant="outline">#{tag}</Badge>
              </li>
            ))}
          </ul>
          <Link
            href={`/blog/${post.slug}`}
            className="type-button inline-flex items-center gap-1.5 rounded-sm text-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Read post
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </CardContent>
    </GlassCard>
  );
}
