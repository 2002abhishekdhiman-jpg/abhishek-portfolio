/**
 * Add Cloudinary delivery transforms (auto format, auto quality, width) to a
 * Cloudinary image URL. Other URLs are returned unchanged.
 */
export function optimizeImageUrl(url: string, width?: number): string {
  if (!url || !/res\.cloudinary\.com/i.test(url) || !url.includes("/upload/")) {
    return url;
  }
  if (url.includes("f_auto") || url.includes("q_auto")) {
    return url;
  }
  const parts = ["f_auto", "q_auto"];
  if (width && width > 0) {
    parts.push(`w_${Math.round(width)}`);
  }
  return url.replace("/upload/", `/upload/${parts.join(",")}/`);
}
