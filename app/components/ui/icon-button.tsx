"use client";

import { forwardRef, type ReactNode } from "react";
import { Button, type ButtonProps } from "./button";

export type IconButtonProps = Omit<ButtonProps, "size" | "children"> & {
  /** Accessible name. Required because the button has no visible text. */
  label: string;
  children: ReactNode;
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    { label, variant = "ghost", className, children, ...props },
    ref,
  ) {
    return (
      <Button
        ref={ref}
        size="icon"
        variant={variant}
        aria-label={label}
        className={className}
        {...props}
      >
        {children}
      </Button>
    );
  },
);
