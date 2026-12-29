"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application Error:", error);
  }, [error]);

  return (
    <Container className="relative flex min-h-[75vh] flex-1 items-center justify-center overflow-hidden py-20">
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/10 blur-[100px]" />
        <div className="absolute left-1/4 top-1/4 h-40 w-40 rounded-full bg-purple-500/10 blur-[80px]" />
        <div className="absolute bottom-1/4 right-1/4 h-40 w-40 rounded-full bg-cyan-500/10 blur-[80px]" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "radial-gradient(currentColor 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
      </div>

      {/* Error Content */}
      <div className="relative z-10 mx-auto w-full max-w-xl text-center">

        {/* Animated Error Icon */}
        <div className="relative mx-auto mb-8 flex h-28 w-28 items-center justify-center">
          <div className="absolute inset-0 animate-ping rounded-full border border-red-500/20 [animation-duration:1s]" />

          <div className="absolute inset-2 rounded-full border border-red-500/20" />

          <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl ">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-10 w-10 text-red-500"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 9v4" />
              <path d="M12 17h.01" />
              <path d="M10.3 3.9 2.9 17a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
            </svg>
          </div>
        </div>

        {/* Status Badge */}
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/5 px-4 py-2 text-xs font-medium tracking-wide text-red-500">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
          </span>
          APPLICATION ERROR
        </div>

        {/* Heading */}
        <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-5xl">
          Oops! Something{" "}
          <span className="bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent">
            went wrong.
          </span>
        </h1>

        <p className="mx-auto mb-8 max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
          We encountered an unexpected problem while loading this page.
          Don&apos;t worry, your experience isn&apos;t lost. Let&apos;s try again!
        </p>

        {/* Error Information */}
        <div className="mx-auto mb-8 max-w-sm rounded-xl border border-border/60 bg-muted/30 p-4 text-left backdrop-blur-md">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            ERROR DETAILS
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-muted-foreground">
              STATUS
            </span>
            <span className="font-mono text-xs text-red-500">
              Something went wrong
            </span>
          </div>
          {error.digest && (
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="font-mono text-xs text-muted-foreground">
                ERROR ID
              </span>
              <span className="max-w-[180px] truncate font-mono text-xs text-foreground">
                {error.digest}
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button
            onClick={reset}
            className="group h-11 min-w-[145px] gap-2 rounded-xl bg-primary px-6 shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4 transition-transform duration-500 group-hover:rotate-180"
            >
              <path d="M20 7v5h-5" />
              <path d="M20 12a8 8 0 1 0 2 5" />
            </svg>
            Try Again
          </Button>

          <Button
            asChild
            variant="outline"
            className="h-11 min-w-[145px] gap-2 rounded-xl px-6 transition-all duration-300 hover:-translate-y-0.5"
          >
            <Link href="/">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-4 w-4"
              >
                <path d="m3 10 9-7 9 7" />
                <path d="M5 9v11h14V9" />
                <path d="M9 20v-7h6v7" />
              </svg>
              Back to Home
            </Link>
          </Button>
        </div>

        {/* Footer */}
        <div className="mt-12 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <span className="h-px w-8 bg-border" />
          <span>Thanks for your patience</span>
          <span className="h-px w-8 bg-border" />
        </div>
      </div>
    </Container>
  );
}
