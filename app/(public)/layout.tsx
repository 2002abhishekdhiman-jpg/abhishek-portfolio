import type { ReactNode } from "react";
import { BackToTop } from "@/components/layout/back-to-top";
import HalftoneWordmarkFooter from "@/components/ui/halftone-wordmark-footer";
import { Header } from "@/components/ui/header-2";
import { PageTransition } from "@/components/layout/page-transition";
import { AskAbhishek } from "@/features/chatbot/components/ask-abhishek";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="flex min-h-dvh flex-col">
        <Header />
        <main id="main-content" className="flex flex-1 flex-col">
          {children}
        </main>
        <HalftoneWordmarkFooter wordmark="Abhishek Dhiman" subtitle="Full Stack Developer" label="Abhishek Dhiman" meta="©2026 · Portfolio" crop={0} height="640px" />
        <BackToTop />
        <PageTransition />
        <AskAbhishek />
      </div>
    </>
  );
}
