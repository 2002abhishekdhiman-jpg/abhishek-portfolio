"use client";

import { renderToStaticMarkup } from "react-dom/server";
import { useTheme } from "next-themes";
import CardSphere, {
  type CardSphereLogo,
} from "@/components/ui/cue-interactive-card-sphere";
import { TECH_CATALOG } from "@/lib/tech-catalog";

/** The same logos that the old home marquee showed, rendered as SVG strings for the sphere cards. */
const LOGOS: CardSphereLogo[] = TECH_CATALOG.map((item) => {
  const Icon = item.icon;
  const hex = /text-\[(#[0-9A-Fa-f]{3,8})\]/.exec(item.colorClass)?.[1];
  return {
    label: item.name,
    color: hex ?? "fg",
    svg: renderToStaticMarkup(<Icon />),
  };
});

export function TechSphere() {
  const { resolvedTheme } = useTheme();
  return (
    <CardSphere
      logos={LOGOS}
      theme={resolvedTheme === "light" ? "light" : "dark"}
      allowThemeToggle={false}
    />
  );
}
