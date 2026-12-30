import { GlossySliderButton } from "@/components/ui/glossy-slider-button";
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
    <GlossySliderButton
      href={href}
      variant="accent"
      size={size}
      className={cn(className)}
    >
      {label}
    </GlossySliderButton>
  );
}
