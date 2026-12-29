import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { MotionProvider } from "@/providers/motion-provider";
import { StarsBackground } from "@/components/ui/stars";
import { ThemeProvider } from "@/providers/theme-provider";
import { ToastProvider } from "@/providers/toast-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://abhishekdhiman.com",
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
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://abhishekdhiman.com"
  ),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-dvh bg-background font-sans text-foreground">
        <ThemeProvider>
          <MotionProvider>
            <StarsBackground className="min-h-dvh">{children}</StarsBackground>
          </MotionProvider>
          <ToastProvider />
        </ThemeProvider>
      </body>
    </html>
  );
}
