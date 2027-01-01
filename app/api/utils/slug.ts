import { randomBytes } from "node:crypto";

/** Convert a title into a URL-safe slug. */
export function toSlug(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/g, "");
}

/** Make sure a slug is unique in a model by adding a short suffix. */
export async function ensureUniqueSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>,
): Promise<string> {
  const clean = toSlug(base) || "item";
  if (!(await exists(clean))) {
    return clean;
  }
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = `${clean}-${randomBytes(2).toString("hex")}`;
    if (!(await exists(candidate))) {
      return candidate;
    }
  }
  return `${clean}-${randomBytes(4).toString("hex")}`;
}
