import type { BlogBlock } from "@/types/portfolio";

export function PostContent({ blocks }: { blocks: BlogBlock[] }) {
  return (
    <div className="flex flex-col gap-6">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          return (
            <h2
              key={index}
              className="type-section-title mt-4 text-foreground first:mt-0"
            >
              {block.text}
            </h2>
          );
        }

        if (block.type === "list") {
          return (
            <ul
              key={index}
              className="type-body list-disc space-y-2 pl-5 text-foreground marker:text-accent"
            >
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          );
        }

        if (block.type === "code") {
          return (
            <div
              key={index}
              className="overflow-hidden rounded-xl border border-border bg-surface"
            >
              <div className="type-label flex items-center justify-between border-b border-border px-4 py-2 text-muted-foreground">
                <span>{block.language}</span>
              </div>
              <pre className="type-code overflow-x-auto p-4 text-foreground">
                <code>{block.code}</code>
              </pre>
            </div>
          );
        }

        return (
          <p key={index} className="type-body-lg text-foreground">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}
