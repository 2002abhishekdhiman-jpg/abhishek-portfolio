import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { contactLink } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export type ContactCtaProps = {
  href?: string;
  label?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
};

export function ContactCta({
  href = contactLink.href,
  label = contactLink.label,
  className,
  size = "md",
}: ContactCtaProps) {
  return (
    <Button asChild variant="accent" size={size} className={cn(className)}>
      <Link href={href}>
        {label}
        <ArrowUpRight aria-hidden="true" className="size-4" />
      </Link>
    </Button>
  );
}
