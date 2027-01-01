import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { MotionProvider } from "@/providers/motion-provider";
import { StarsBackground } from "@/components/ui/stars";
import { ThemeProvider } from "@/providers/theme-provider";
import { ToastProvider } from "@/providers/toast-provider";
import Script from "next/script";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const array = localFont({
  src: [
    {
      path: "../public/fonts/Array_Complete/Fonts/WEB/fonts/Array-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/Array_Complete/Fonts/WEB/fonts/Array-Semibold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../public/fonts/Array_Complete/Fonts/WEB/fonts/Array-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-array-face",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

// Array Wide is a separate width variant of the same family. It is not preloaded
// because it is only used when a component asks for it with `font-array-wide`.
const arrayWide = localFont({
  src: [
    {
      path: "../public/fonts/Array_Complete/Fonts/WEB/fonts/Array-Wide.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/Array_Complete/Fonts/WEB/fonts/Array-SemiboldWide.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../public/fonts/Array_Complete/Fonts/WEB/fonts/Array-BoldWide.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-array-wide-face",
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "Abhishek Dhiman | Full Stack Developer",
    template: "%s | Abhishek Dhiman",
  },
  description:
    "Portfolio of Abhishek Dhiman, a Full Stack Developer building modern web applications.",
  openGraph: {
    title: "Abhishek Dhiman | Full Stack Developer",
    description:
      "Portfolio of Abhishek Dhiman, a Full Stack Developer building modern web applications.",
    url: getSiteUrl(),
    siteName: "Abhishek Dhiman Portfolio",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Abhishek Dhiman | Full Stack Developer",
    description:
      "Portfolio of Abhishek Dhiman, a Full Stack Developer building modern web applications.",
  },
  metadataBase: new URL(getSiteUrl()),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${array.variable} ${arrayWide.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-dvh bg-background font-sans text-foreground" suppressHydrationWarning>
        <ThemeProvider>
          <MotionProvider>
            <StarsBackground className="min-h-dvh">{children}</StarsBackground>
          </MotionProvider>
          <ToastProvider />
        </ThemeProvider>
        <Script
          id="intro-boot"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var k="portfolio-intro-seen";if(sessionStorage.getItem(k)==="1")return;if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;document.documentElement.classList.add("intro-pending");setTimeout(function(){document.documentElement.classList.remove("intro-pending")},9000)}catch(e){}})();`,
          }}
        />
      </body>
    </html>
  );
}
