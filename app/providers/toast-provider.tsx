"use client";

import { useTheme } from "next-themes";
import { Toaster } from "sonner";

export function ToastProvider() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      position="bottom-right"
      theme={resolvedTheme === "light" ? "light" : "dark"}
      toastOptions={{
        classNames: {
          toast:
            "border border-border bg-surface-elevated text-foreground shadow-lg",
          title: "type-small font-medium text-foreground",
          description: "type-small text-muted-foreground",
          actionButton:
            "type-button rounded-md bg-primary text-primary-foreground",
          cancelButton:
            "type-button rounded-md bg-secondary text-secondary-foreground",
          closeButton:
            "border-border bg-surface text-muted-foreground hover:text-foreground",
          success: "text-success",
          error: "text-destructive",
          warning: "text-warning",
          info: "text-foreground",
        },
      }}
    />
  );
}
