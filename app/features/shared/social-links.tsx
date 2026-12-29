import { AtSign, Briefcase, GitBranch, Globe, Mail } from "lucide-react";
import type { SocialLink, SocialPlatform } from "@/types/portfolio";
import { cn } from "@/lib/utils";

const icons: Record<SocialPlatform, typeof Mail> = {
  github: GitBranch,
  linkedin: Briefcase,
  x: AtSign,
  mail: Mail,
  website: Globe,
};

export function SocialLinks({
  links,
  className,
}: {
  links: SocialLink[];
  className?: string;
}) {
  if (links.length === 0) {
    return null;
  }

  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {links.map((link) => {
        const Icon = icons[link.platform];
        const external = link.platform !== "mail";
        return (
          <li key={`${link.platform}-${link.href}`}>
            <a
              href={link.href}
              {...(external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-accent/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Icon aria-hidden="true" className="size-4" />
              {link.label}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
