import { Menu } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ContactCta } from "@/components/navigation/contact-cta";
import { DesktopNav } from "@/components/navigation/desktop-nav";
import { MobileNav } from "@/components/navigation/mobile-nav";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { navLinks } from "@/lib/navigation";

function DesktopNavFallback() {
  return (
    <nav aria-label="Primary" className="hidden md:block">
      <ul className="flex items-center gap-1">
        {navLinks.map((link) => (
          <li key={link.label}>
            {link.children ? (
              <span className="inline-flex cursor-default items-center rounded-md px-3 py-2 text-sm font-medium text-muted-foreground">
                {link.label}
              </span>
            ) : (
              <Link
                href={link.href}
                className="inline-flex items-center rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

function MobileNavFallback() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground md:hidden"
    >
      <Menu className="size-5" />
    </span>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Logo />
        <Suspense fallback={<DesktopNavFallback />}>
          <DesktopNav />
        </Suspense>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <ContactCta size="sm" className="hidden sm:inline-flex" />
          <Suspense fallback={<MobileNavFallback />}>
            <MobileNav />
          </Suspense>
        </div>
      </Container>
    </header>
  );
}
