import type { ReactNode } from "react";
import { BackToTop } from "@/components/layout/back-to-top";
import HalftoneWordmarkFooter from "@/components/ui/halftone-wordmark-footer";
import { Header } from "@/components/ui/header-2";
import { ScrollReveal } from "@/components/animations/scroll-reveal";
import { PageTransition } from "@/components/layout/page-transition";
import dynamic from "next/dynamic";

const AskAbhishek = dynamic(() =>
  import("@/features/chatbot/components/ask-abhishek").then((mod) => mod.AskAbhishek),
);
import { PortfolioIntro } from "@/components/intro/portfolio-intro";
import { portfolioService } from "@/services";

/** Runs before first paint: hides the site until the intro finishes or is skipped. */
const INTRO_BOOT_SCRIPT = `(function(){try{var k="portfolio-intro-seen";if(sessionStorage.getItem(k)==="1")return;if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;document.documentElement.classList.add("intro-pending");setTimeout(function(){document.documentElement.classList.remove("intro-pending")},9000)}catch(e){}})();`;

export default async function PublicLayout({ children }: { children: ReactNode }) {
  let logoName = "Abhishek Dhiman";
  let logoImage: string | undefined;
  try {
    const profile = await portfolioService.getProfile();
    logoName = profile.name;
    logoImage = profile.profileImage;
  } catch {
    // API unreachable: the logo falls back to the initials.
  }

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT_SCRIPT }} />
      <PortfolioIntro>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <div className="flex min-h-dvh flex-col">
          <Header logoName={logoName} logoImage={logoImage} />
          <main id="main-content" className="flex flex-1 flex-col">
            {children}
          </main>
          <HalftoneWordmarkFooter wordmark="Abhishek Dhiman" subtitle="Full Stack Developer" label="Abhishek Dhiman" meta="©2026 · Portfolio" crop={0} height="640px" />
          <BackToTop />
          <ScrollReveal />
          <PageTransition />
          <AskAbhishek />
        </div>
      </PortfolioIntro>
    </>
  );
}
