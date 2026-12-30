import { AboutPreview } from "@/features/home/components/about-preview";
import { BlogPreview } from "@/features/home/components/blog-preview";
import { ContactCtaSection } from "@/features/home/components/contact-cta-section";
import { ExperiencePreview } from "@/features/home/components/experience-preview";
import { FeaturedProjects } from "@/features/home/components/featured-projects";
import { Hero } from "@/features/home/components/hero";
import { ServicesPreview } from "@/features/home/components/services-preview";
import { SkillsOverview } from "@/features/home/components/skills-overview";
import { cacheLife } from "next/cache";
import { portfolioService } from "@/services";

/** Async data part of the home page, rendered inside a Suspense boundary. */
export async function HomeContent() {
  "use cache";
  cacheLife("minutes");

  const [profile, featuredProjects, skillCategories, experience, services, posts] =
    await Promise.all([
      portfolioService.getProfile(),
      portfolioService.getFeaturedProjects(),
      portfolioService.getSkillCategories(),
      portfolioService.getExperience(),
      portfolioService.getServices(),
      portfolioService.getPosts(),
    ]);

  return (
    <section aria-label="Portfolio home">
      <Hero profile={profile} />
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
