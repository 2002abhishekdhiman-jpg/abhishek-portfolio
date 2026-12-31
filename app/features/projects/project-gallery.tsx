import { ImageIcon } from "lucide-react";
import Image from "next/image";
import { optimizeImageUrl } from "@/lib/image-url";
import type { ProjectScreenshot } from "@/types/portfolio";

export function ProjectGallery({
  screenshots,
}: {
  screenshots: ProjectScreenshot[];
}) {
  if (screenshots.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {screenshots.map((shot, index) => (
        <figure
          key={`${shot.alt}-${index}`}
          className="overflow-hidden rounded-xl border border-border bg-surface"
        >
          <div className="relative aspect-[16/10] bg-secondary/50">
            {shot.src ? (
              <Image
                src={optimizeImageUrl(shot.src, 800)}
                alt={shot.alt}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
                <ImageIcon aria-hidden="true" className="size-8 opacity-60" />
                <span className="type-label text-[0.625rem]">
                  Screenshot placeholder
                </span>
              </div>
            )}
          </div>
          <figcaption className="type-small border-t border-border px-4 py-3 text-muted-foreground">
            {shot.alt}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
