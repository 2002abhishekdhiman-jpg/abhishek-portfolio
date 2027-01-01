export type SocialPlatform = "github" | "linkedin" | "x" | "mail" | "website";

export type SocialLink = {
  label: string;
  href: string;
  platform: SocialPlatform;
};

export type AboutContent = {
  introduction: string;
  background: string;
  developmentInterests: string;
  technicalInterests: string;
  careerGoals: string;
  journey: string;
};

export type Profile = {
  name: string;
  title: string;
  /** One or two sentences for the hero and cards. */
  shortBio: string;
  /** Absolute path to the profile image. Empty when no image exists. */
  profileImage?: string;
  location?: string;
  email?: string;
  availability?: "available" | "open_to_work" | "not_available";
  resumeInfo?: string;
  socials: SocialLink[];
  about: AboutContent;
};

export type ProjectScreenshot = {
  alt: string;
  /** Image path. When empty, the UI shows a placeholder panel. */
  src?: string;
};

export type Project = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: string;
  technologies: string[];
  features: string[];
  featured: boolean;
  /** True for sample content that is not a real project. */
  isDemo: boolean;
  coverImage?: string;
  screenshots: ProjectScreenshot[];
  githubUrl?: string;
  liveUrl?: string;
};

export type SkillItem = {
  id: string;
  name: string;
  description: string;
  /** Tech catalog key used to render the logo. */
  logo?: string;
};

export type SkillCategory = {
  id: string;
  title: string;
  description: string;
  skills: SkillItem[];
  /** True when the list is sample content, not a verified skill list. */
  isDemo: boolean;
};

export type ExperienceEntry = {
  id: string;
  role: string;
  organization: string;
  startDate: string;
  endDate?: string;
  location?: string;
  summary: string;
  highlights: string[];
};

export type EducationEntry = {
  id: string;
  qualification: string;
  institution: string;
  startDate: string;
  endDate?: string;
  location?: string;
  summary?: string;
};

export type CertificationEntry = {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
  summary?: string;
};

export type ServiceIconName =
  | "fullstack"
  | "frontend"
  | "backend"
  | "api"
  | "performance"
  | "maintenance";

export type Service = {
  slug: string;
  title: string;
  description: string;
  features: string[];
  icon: ServiceIconName;
  imageUrl?: string;
};

export type BlogBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] }
  | { type: "code"; language: string; code: string };

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  publishedAt: string;
  content: BlogBlock[];
  /** True for sample posts. The UI labels them clearly. */
  isDemo: boolean;
};

export type ResumeInfo = {
  available: boolean;
  /** Public path to the PDF, for example "/resume.pdf". */
  fileUrl?: string;
  /** Same file, sent as a download. */
  downloadUrl?: string;
  updatedAt?: string;
};

export type ContactPayload = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export type ContactFieldErrors = Partial<Record<keyof ContactPayload, string>>;
