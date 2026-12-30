import { AboutPreview } from "@/features/home/components/about-preview";
import { BlogPreview } from "@/features/home/components/blog-preview";
import { ContactCtaSection } from "@/features/home/components/contact-cta-section";
import { ExperiencePreview } from "@/features/home/components/experience-preview";
import { FeaturedProjects } from "@/features/home/components/featured-projects";
import { Hero } from "@/features/home/components/hero";
import { TechMarquee } from "@/features/home/components/tech-marquee";
import { ServicesPreview } from "@/features/home/components/services-preview";
import { SkillsOverview } from "@/features/home/components/skills-overview";
import { cacheLife } from "next/cache";
import { portfolioService } from "@/services";
import {
  EMPTY_ABOUT,
  VERIFIED_IDENTITY,
} from "@/services/api/api-portfolio-service";
import type { Profile } from "@/types/portfolio";

/** Async data part of the home page, rendered inside a Suspense boundary. */
export async function HomeContent() {
  "use cache";
  cacheLife("minutes");

  const fallbackProfile: Profile = {
    ...VERIFIED_IDENTITY,
    shortBio: "",
    socials: [],
    about: EMPTY_ABOUT,
  };

  let profile = fallbackProfile;
  let featuredProjects: Awaited<ReturnType<typeof portfolioService.getFeaturedProjects>> = [];
  let skillCategories: Awaited<ReturnType<typeof portfolioService.getSkillCategories>> = [];
  let experience: Awaited<ReturnType<typeof portfolioService.getExperience>> = [];
  let services: Awaited<ReturnType<typeof portfolioService.getServices>> = [];
  let posts: Awaited<ReturnType<typeof portfolioService.getPosts>> = [];

  try {
    [
      profile,
      featuredProjects,
      skillCategories,
      experience,
      services,
      posts,
    ] = await Promise.all([
      portfolioService.getProfile(),
      portfolioService.getFeaturedProjects(),
      portfolioService.getSkillCategories(),
      portfolioService.getExperience(),
      portfolioService.getServices(),
      portfolioService.getPosts(),
    ]);
  } catch {
    // Keep the build working even if the portfolio API is temporarily
    // unavailable or returns an unexpected response.
  }

  return (
    <section aria-label="Portfolio home">
      <Hero profile={profile} />
      <TechMarquee />
      <FeaturedProjects projects={featuredProjects} />
      <AboutPreview profile={profile} />
      <SkillsOverview categories={skillCategories} />
      <ExperiencePreview entries={experience} />
      <ServicesPreview services={services} />
      <BlogPreview posts={posts.slice(0, 3)} />
      <ContactCtaSection />
    </section>
  );
}
