"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { MouseEventHandler, ReactNode } from "react";
import { cn } from "@/lib/utils";

type BaseProps = {
  children: ReactNode;
  /** Keeps the existing button color: primary (white/black) or accent (orange). */
  variant?: "primary" | "accent";
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Icon shown in the slider at rest. Defaults to a right arrow. */
  icon?: ReactNode;
};

type LinkProps = BaseProps & {
  href: string;
  external?: boolean;
  /** Render a plain link that downloads the file. */
  download?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  disabled?: never;
  type?: never;
};

type ActionProps = BaseProps & {
  href?: undefined;
  external?: never;
  download?: never;
  type?: "button" | "submit";
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
};

export type GlossySliderButtonProps = LinkProps | ActionProps;

export function GlossySliderButton(props: GlossySliderButtonProps) {
  const {
    children,
    variant = "primary",
    size = "md",
    className,
    icon,
    disabled,
  } = props;

  const classes = cn(
    "gsb",
    `gsb--${variant}`,
    `gsb--${size}`,
    disabled && "gsb--disabled",
    className,
  );

  const content = (
    <>
      <span className="gsb-slider" aria-hidden="true">
        <span className="gsb-icon gsb-icon-rest">
          {icon ?? <ArrowRight />}
        </span>
        <span className="gsb-icon gsb-icon-hover">
          <ArrowUpRight />
        </span>
      </span>
      <span className="gsb-text">{children}</span>
    </>
  );

  if (props.href !== undefined) {
    if (props.download) {
      return (
        <a
          href={props.href}
          download
          className={classes}
          onClick={props.onClick}
          suppressHydrationWarning
        >
          {content}
        </a>
      );
    }

    if (props.external) {
      return (
        <a
          href={props.href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
          onClick={props.onClick}
          suppressHydrationWarning
        >
          {content}
        </a>
      );
    }

    return (
      <Link href={props.href} className={classes} onClick={props.onClick} suppressHydrationWarning>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={props.type ?? "button"}
      className={classes}
      onClick={props.onClick}
      disabled={disabled}
      suppressHydrationWarning
    >
      {content}
    </button>
  );
}
