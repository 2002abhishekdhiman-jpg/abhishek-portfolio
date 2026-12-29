"use client";

import { ArrowUp } from "lucide-react";
import { useSyncExternalStore } from "react";
import { IconButton } from "@/components/ui/icon-button";

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

function getVisible() {
  return window.scrollY > 480;
}

/** Appears after the user scrolls down a little. */
export function BackToTop() {
  const visible = useSyncExternalStore(subscribeToScroll, getVisible, () => false);

  if (!visible) {
    return null;
  }

  return (
    <IconButton
      label="Back to top"
      variant="outline"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-6 right-6 z-40 bg-surface shadow-lg animate-fade-in"
    >
      <ArrowUp aria-hidden="true" className="size-4" />
    </IconButton>
  );
}
