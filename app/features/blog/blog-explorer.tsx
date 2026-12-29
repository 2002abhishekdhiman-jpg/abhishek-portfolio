"use client";

import { Search, SearchX } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { useMemo, useState } from "react";
import { PostCard } from "./post-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { BlogPost } from "@/types/portfolio";

const ALL = "all";

export function BlogExplorer({ posts }: { posts: BlogPost[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);
  const [tag, setTag] = useState(ALL);

  const categories = useMemo(
    () => Array.from(new Set(posts.map((post) => post.category))).sort(),
    [posts],
  );

  const tags = useMemo(
    () => Array.from(new Set(posts.flatMap((post) => post.tags))).sort(),
    [posts],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return posts.filter((post) => {
      const matchesQuery =
        needle === "" ||
        post.title.toLowerCase().includes(needle) ||
        post.excerpt.toLowerCase().includes(needle) ||
        post.tags.some((item) => item.toLowerCase().includes(needle));

      const matchesCategory =
        category === ALL || post.category === category;
      const matchesTag = tag === ALL || post.tags.includes(tag);

      return matchesQuery && matchesCategory && matchesTag;
    });
  }, [posts, query, category, tag]);

  const hasFilters = query.trim() !== "" || category !== ALL || tag !== ALL;

  function clearFilters() {
    setQuery("");
    setCategory(ALL);
    setTag(ALL);
  }

  return (
    <div className="flex flex-col gap-8">
      <div
        role="search"
        aria-label="Filter posts"
        className="grid gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]"
      >
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search posts, tags, or keywords"
            aria-label="Search posts"
            className="pl-9"
          />
        </div>

        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger aria-label="Filter by category">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All categories</SelectItem>
            {categories.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={tag} onValueChange={setTag}>
          <SelectTrigger aria-label="Filter by tag">
            <SelectValue placeholder="Tag" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All tags</SelectItem>
            {tags.map((item) => (
              <SelectItem key={item} value={item}>
                #{item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between gap-4">
        <p className="type-small text-muted-foreground" role="status">
          {filtered.length} {filtered.length === 1 ? "post" : "posts"} found
        </p>
        {hasFilters ? (
          <Button variant="link" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        ) : null}
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      ) : (
        <GlassCard tilt={4}>
          <EmptyState
            icon={SearchX}
            title={posts.length === 0 ? "No posts yet" : "No posts match your filters"}
            description={
              posts.length === 0
                ? "New articles will appear here when they are published."
                : "Try a different search term or clear the filters to see every post."
            }
            action={
              posts.length > 0 && hasFilters ? (
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        </GlassCard>
      )}
    </div>
  );
}
