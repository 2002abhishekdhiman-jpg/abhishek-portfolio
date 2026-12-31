'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { MenuToggleIcon } from '@/components/ui/menu-toggle-icon';
import { useScroll } from '@/components/ui/use-scroll';
import { Logo } from '@/components/ui/logo';
import { GlossySliderButton } from '@/components/ui/glossy-slider-button';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { navLinks, contactLink } from '@/lib/navigation';
import { gsap, prefersReducedMotion } from '@/lib/animations/gsap';

const ACTIVE_PILL =
  'border border-white/25 bg-white/15 text-foreground shadow-[inset_1px_1px_0_rgba(255,255,255,.45),inset_-1px_-1px_0_rgba(255,255,255,.1),0_6px_16px_-10px_rgba(0,0,0,.6)] backdrop-blur-md hover:bg-white/20';

export function Header({
  logoName,
  logoImage,
}: {
  logoName?: string;
  logoImage?: string;
} = {}) {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);
  const scrolled = useScroll(10);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const hasOpenedRef = React.useRef(false);

  React.useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  React.useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const items = gsap.utils.toArray<HTMLElement>(
      panel.querySelectorAll('[data-mobile-menu-item]'),
    );

    if (prefersReducedMotion()) {
      gsap.set(panel, {
        autoAlpha: open ? 1 : 0,
        pointerEvents: open ? 'auto' : 'none',
      });
      return;
    }

    gsap.killTweensOf([panel, ...items]);

    if (open) {
      hasOpenedRef.current = true;
      gsap.set(panel, { autoAlpha: 1, pointerEvents: 'auto' });
      const tl = gsap.timeline();
      tl.fromTo(
        panel,
        { clipPath: 'inset(0 0 100% 0)' },
        {
          clipPath: 'inset(0 0 0% 0)',
          duration: 0.5,
          ease: 'power4.out',
          clearProps: 'clipPath',
        },
      ).fromTo(
        items,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.06,
          ease: 'power3.out',
        },
        '-=0.28',
      );
      return () => {
        tl.kill();
      };
    }

    if (!hasOpenedRef.current) {
      gsap.set(panel, { autoAlpha: 0, pointerEvents: 'none' });
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => gsap.set(panel, { pointerEvents: 'none' }),
    });
    tl.to(items, {
      y: 12,
      opacity: 0,
      duration: 0.18,
      stagger: 0.02,
      ease: 'power1.in',
    }).to(
      panel,
      { autoAlpha: 0, duration: 0.24, ease: 'power1.in' },
      '-=0.06',
    );
    return () => {
      tl.kill();
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 mx-auto w-full max-w-5xl px-3 pt-3 md:px-0 md:pt-4">
      <div
        className={cn(
          'relative overflow-visible rounded-2xl border border-white/20 backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 ease-out',
          'bg-[linear-gradient(150deg,rgba(255,255,255,.12),rgba(255,255,255,.03)_34%,rgba(255,255,255,.01)_62%,rgba(255,255,255,.07)),rgba(10,12,16,.35)]',
          'shadow-[inset_1.5px_1.5px_0_rgba(255,255,255,.55),inset_-1px_-1px_0_rgba(255,255,255,.14),inset_0_18px_40px_-18px_rgba(255,255,255,.22),0_15px_35px_-18px_rgba(0,0,0,.45)]',
          scrolled && 'border-white/30 shadow-[inset_1.5px_1.5px_0_rgba(255,255,255,.55),inset_-1px_-1px_0_rgba(255,255,255,.14),inset_0_18px_40px_-18px_rgba(255,255,255,.22),0_20px_45px_-18px_rgba(0,0,0,.55)]',
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(70%_34%_at_18%_0%,rgba(255,255,255,.34),transparent_70%),radial-gradient(60%_22%_at_90%_100%,rgba(255,255,255,.14),transparent_70%),linear-gradient(115deg,transparent_38%,rgba(255,255,255,.07)_46%,transparent_54%)]"
        />
        <nav
          className={cn(
            'relative flex h-14 w-full items-center justify-between px-3 transition-all duration-300 ease-out md:h-12',
            {
              'md:px-2': scrolled,
            },
          )}
        >
          <Logo name={logoName} imageUrl={logoImage} />
          <div className="hidden items-center gap-2 md:flex">
            {navLinks.map((link) => {
              const active = link.children
                ? link.children.some((child) => isActive(child.href))
                : isActive(link.href);
              if (link.children) {
                return (
                  <div key={link.label} className="group relative">
                    {/* A span, not a button: browser extensions add extra
                        attributes to real buttons and break hydration. */}
                    <span
                      tabIndex={0}
                      aria-haspopup="menu"
                      className={buttonVariants({
                        variant: 'ghost',
                        className: cn('relative cursor-default', active && ACTIVE_PILL),
                      })}
                    >
                      {link.label}
                      <ChevronDown
                        aria-hidden="true"
                        className="ml-1 size-3.5 transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180"
                      />
                    </span>
                    <div className="pointer-events-none absolute left-0 top-full z-50 translate-y-2 scale-95 pt-2 opacity-0 transition-all duration-300 ease-out group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:scale-100 group-focus-within:opacity-100">
                      <div
                        role="menu"
                        className="min-w-48 origin-top rounded-xl border border-white/20 bg-[linear-gradient(150deg,rgba(255,255,255,.14),rgba(255,255,255,.04)_34%,rgba(255,255,255,.01)_62%,rgba(255,255,255,.08)),rgba(10,12,16,.72)] p-1.5 shadow-[inset_1.5px_1.5px_0_rgba(255,255,255,.4),0_18px_40px_-18px_rgba(0,0,0,.6)] backdrop-blur-xl"
                      >
                        {link.children.map((child) => {
                          const childActive = isActive(child.href);
                          return (
                            <Link
                              key={child.href}
                              role="menuitem"
                              href={child.href}
                              aria-current={childActive ? 'page' : undefined}
                              className={cn(
                                'flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                childActive
                                  ? 'bg-white/15 text-foreground'
                                  : 'text-muted-foreground hover:bg-white/10 hover:text-foreground',
                              )}
                            >
                              {child.label}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              }
              return (
                <Link
                  key={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={buttonVariants({
                    variant: 'ghost',
                    className: cn('relative', active && ACTIVE_PILL),
                  })}
                  href={link.href}
                >
                  {link.label}
                </Link>
              );
            })}
            <ThemeToggle />
            <Button variant="outline" asChild>
              <Link
                href="/resume"
                aria-current={isActive('/resume') ? 'page' : undefined}
                className={cn(isActive('/resume') && ACTIVE_PILL)}
              >
                Resume
              </Link>
            </Button>
            {isActive(contactLink.href) ? (
              <Link
                href={contactLink.href}
                aria-current="page"
                className={buttonVariants({
                  variant: 'ghost',
                  className: cn(ACTIVE_PILL),
                })}
              >
                {contactLink.label}
              </Link>
            ) : (
              <GlossySliderButton href={contactLink.href} variant="primary">
                {contactLink.label}
              </GlossySliderButton>
            )}
          </div>
          <Button
            size="icon"
            variant="outline"
            onClick={() => setOpen(!open)}
            className="md:hidden"
          >
            <MenuToggleIcon open={open} className="size-5" duration={300} />
          </Button>
        </nav>
      </div>

      <div
        ref={panelRef}
        aria-hidden={!open}
        className={cn(
          'bg-background/90 supports-[backdrop-filter]:bg-background/75 fixed top-[4.25rem] right-0 bottom-0 left-0 z-50 flex flex-col overflow-hidden border-y border-white/15 backdrop-blur-xl md:hidden',
          'pointer-events-none invisible opacity-0',
        )}
      >
        <div className="flex h-full w-full flex-col justify-between gap-y-2 p-4">
          <div className="grid gap-y-2">
            {navLinks.map((link) => {
              if (link.children) {
                return (
                  <div key={link.label} data-mobile-menu-item className="grid gap-y-1">
                    <p className="px-4 pt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {link.label}
                    </p>
                    {link.children.map((child) => {
                      const childActive = isActive(child.href);
                      return (
                        <Link
                          key={child.href}
                          aria-current={childActive ? 'page' : undefined}
                          className={buttonVariants({
                            variant: 'ghost',
                            className: cn('justify-start pl-6', childActive && ACTIVE_PILL),
                          })}
                          href={child.href}
                          onClick={() => setOpen(false)}
                        >
                          {child.label}
                        </Link>
                      );
                    })}
                  </div>
                );
              }
              const active = isActive(link.href);
              return (
                <Link
                  key={link.label}
                  data-mobile-menu-item
                  aria-current={active ? 'page' : undefined}
                  className={buttonVariants({
                    variant: 'ghost',
                    className: cn('justify-start', active && ACTIVE_PILL),
                  })}
                  href={link.href}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              data-mobile-menu-item
              aria-current={isActive('/resume') ? 'page' : undefined}
              className={buttonVariants({
                variant: 'ghost',
                className: cn('justify-start', isActive('/resume') && ACTIVE_PILL),
              })}
              href="/resume"
              onClick={() => setOpen(false)}
            >
              Resume
            </Link>
          </div>
          <div data-mobile-menu-item className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2">
              <span className="type-small text-muted-foreground">Theme</span>
              <ThemeToggle />
            </div>
            <Link
              href="/resume"
              onClick={() => setOpen(false)}
              aria-current={isActive('/resume') ? 'page' : undefined}
              className={buttonVariants({
                variant: 'outline',
                className: cn('w-full', isActive('/resume') && ACTIVE_PILL),
              })}
            >
              Resume
            </Link>
            {isActive(contactLink.href) ? (
              <Link
                href={contactLink.href}
                onClick={() => setOpen(false)}
                aria-current="page"
                className={buttonVariants({
                  variant: 'ghost',
                  className: cn('w-full', ACTIVE_PILL),
                })}
              >
                {contactLink.label}
              </Link>
            ) : (
              <GlossySliderButton
                href={contactLink.href}
                variant="primary"
                className="w-full"
                onClick={() => setOpen(false)}
              >
                {contactLink.label}
              </GlossySliderButton>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export const WordmarkIcon = (props: React.ComponentProps<'svg'>) => (
  <svg viewBox="0 0 84 24" fill="currentColor" {...props}>
    <path d="M45.035 23.984c-1.34-.062-2.566-.441-3.777-1.16-1.938-1.152-3.465-3.187-4.02-5.36-.199-.784-.238-1.128-.234-2.058 0-.691.008-.87.062-1.207.23-1.5.852-2.883 1.852-4.144.297-.371 1.023-1.09 1.41-1.387 1.399-1.082 2.84-1.68 4.406-1.816.536-.047 1.528-.02 2.047.054 1.227.184 2.227.543 3.106 1.121 1.277.84 2.5 2.184 3.367 3.7.098.168.172.308.172.312-.004 0-1.047.723-2.32 1.598l-2.711 1.867c-.61.422-2.91 2.008-2.993 2.062l-.074.047-1-1.574c-.55-.867-1.008-1.594-1.012-1.61-.007-.019.922-.648 2.188-1.476 1.215-.793 2.2-1.453 2.191-1.46-.02-.032-.508-.27-.691-.34a5 5 0 0 0-.465-.13c-.371-.09-1.105-.125-1.426-.07-1.285.219-2.336 1.3-2.777 2.852-.215.761-.242 1.636-.074 2.355.129.527.383 1.102.691 1.543.234.332.727.82 1.047 1.031.664.434 1.195.586 1.969.555.613-.023 1.027-.129 1.64-.426 1.184-.574 2.16-1.554 2.828-2.843.122-.235.208-.372.227-.368.082.032 3.77 1.938 3.79 1.961.034.032-.407.93-.696 1.414a12 12 0 0 1-1.051 1.477c-.36.422-1.102 1.14-1.492 1.445a9.9 9.9 0 0 1-3.23 1.684 9.2 9.2 0 0 1-2.95.351M74.441 23.996c-1.488-.043-2.8-.363-4.066-.992-1.687-.848-2.992-2.14-3.793-3.774-.605-1.234-.863-2.402-.863-3.894.004-1.149.176-2.156.527-3.11.14-.378.531-1.171.75-1.515 1.078-1.703 2.758-2.934 4.805-3.524.847-.242 1.465-.332 2.433-.351 1.032-.024 1.743.055 2.48.277l.31.09.007 2.48c.004 1.364 0 2.481-.008 2.481a1 1 0 0 1-.12-.055c-.688-.347-2.09-.488-2.962-.296-.754.167-1.296.453-1.785.945a3.7 3.7 0 0 0-1.043 2.11c-.047.382-.02 1.109.055 1.437a3.4 3.4 0 0 0 .941 1.738c.75.75 1.715 1.102 2.875 1.05.645-.03 1.118-.14 1.563-.366q1.721-.864 2.02-3.145c.035-.293.042-1.266.042-7.957V0H84l-.012 8.434c-.008 7.851-.011 8.457-.054 8.757-.196 1.274-.586 2.25-1.301 3.243-1.293 1.808-3.555 3.07-6.145 3.437-.664.098-1.43.14-2.047.125M9.848 23.574a14 14 0 0 1-1.137-.152c-2.352-.426-4.555-1.781-6.117-3.774-.27-.335-.75-1.05-.95-1.406-1.156-2.047-1.695-4.27-1.64-6.77.047-1.995.43-3.66 1.23-5.316.524-1.086 1.04-1.87 1.793-2.715C4.567 1.72 6.652.535 8.793.171 9.68.02 10.093 0 12.297 0h1.789v5.441l-.961.016c-2.36.04-3.441.215-4.441.719-.836.414-1.278.879-1.895 1.976-.219.399-.535 1.02-.535 1.063 0 .02 1.285.027 3.918.027h3.914v5.113h-3.914c-2.54 0-3.918.008-3.918.028 0 .05.254.597.441.953.344.656.649 1.086 1.051 1.48.668.657 1.356.985 2.445 1.16.645.106 1.274.145 2.61.16l1.285.016v5.442l-2.055-.004a120 120 0 0 1-2.183-.016M16.469 14.715c0-5.504.011-9.04.031-9.29a5.54 5.54 0 0 1 1.527-3.48c.778-.82 1.922-1.457 3.118-1.734C21.915.035 22.422 0 24.39 0h1.652v4.914h-1.426c-1.324 0-1.445.004-1.644.055-.739.191-1.059.699-1.106 1.754l-.015.355h4.191v4.914h-4.184v11.602h-5.39ZM27.023 14.727c0-5.223.012-9.04.028-9.278.129-1.98 1.234-3.68 3.012-4.62.87-.462 1.777-.716 2.851-.802A61 61 0 0 1 34.945 0h1.649v4.914h-1.426c-1.32 0-1.441.004-1.64.055-.739.191-1.063.699-1.106 1.754l-.02.355h4.192v4.914H32.41v11.602h-5.387ZM55.48 15.406V7.22h4.66v1.363c0 1.3.005 1.363.051 1.363.04 0 .075-.054.133-.203.38-.98.969-1.68 1.711-2.031.563-.266 1.422-.43 2.492-.48l.414-.02v4.914l-.414.035c-.738.063-1.597.195-2.058.313-.297.082-.688.28-.875.449-.324.289-.532.703-.625 1.254-.094.547-.098.879-.098 5.144v4.274h-5.39Zm0 0" />
  </svg>
);