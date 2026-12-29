import type { BlogBlock } from "@/types/portfolio";

/** Format an ISO date like "2026-01-12" as "Jan 12, 2026". */
export function formatDate(isoDate: string) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** Estimated reading time from blog content blocks. */
export function getReadingTime(content: BlogBlock[]) {
  const text = content
    .map((block) => {
      if (block.type === "list") {
        return block.items.join(" ");
      }
      if (block.type === "code") {
        return block.code;
      }
      return block.text;
    })
    .join(" ");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}
