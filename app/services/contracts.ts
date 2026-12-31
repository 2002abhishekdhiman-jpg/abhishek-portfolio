import type {
  BlogPost,
  CertificationEntry,
  ContactPayload,
  EducationEntry,
  ExperienceEntry,
  Profile,
  Project,
  ResumeInfo,
  Service,
  SkillCategory,
} from "@/types/portfolio";

/**
 * Data contract used by pages and feature components.
 * The local implementation is in ./local/local-portfolio-service.ts.
 * An API implementation can replace it without changing the UI.
 */
export interface PortfolioService {
  getProfile(): Promise<Profile>;
  getProjects(): Promise<Project[]>;
  getFeaturedProjects(): Promise<Project[]>;
  getProjectBySlug(slug: string): Promise<Project | null>;
  getSkillCategories(): Promise<SkillCategory[]>;
  getExperience(): Promise<ExperienceEntry[]>;
  getEducation(): Promise<EducationEntry[]>;
  getCertifications(): Promise<CertificationEntry[]>;
  getServices(): Promise<Service[]>;
  getPosts(): Promise<BlogPost[]>;
  getPostBySlug(slug: string): Promise<BlogPost | null>;
  getResume(): Promise<ResumeInfo>;
}

export interface ContactService {
  sendMessage(payload: ContactPayload): Promise<void>;
}

export class ServiceUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ServiceUnavailableError";
  }
}
