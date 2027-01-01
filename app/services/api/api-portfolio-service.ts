import { ApiClientError } from "@/lib/api-client";
import { apiGet } from "@/lib/api-get";
import type { PortfolioService } from "@/services/contracts";
import type {
  AboutContent,
  BlogBlock,
  BlogPost,
  CertificationEntry,
  EducationEntry,
  ExperienceEntry,
  Profile,
  Project,
  ResumeInfo,
  Service,
  ServiceIconName,
  SkillCategory,
  SkillItem,
  SocialLink,
  SocialPlatform,
} from "@/types/portfolio";

/** API documents include Mongo fields. These types describe what we read. */

type ApiProfile = {
  name?: string;
  title?: string;
  shortBio?: string;
  profileImage?: string;
  socials?: { label: string; href: string; platform: string }[];
  about?: Partial<AboutContent>;
} | null;

type ApiProject = {
  _id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: string;
  technologies?: string[];
  features?: string[];
  featured?: boolean;
  coverImage?: string;
  screenshots?: { alt: string; src?: string }[];
  githubUrl?: string;
  liveUrl?: string;
};

type ApiSkill = {
  _id: string;
  name: string;
  category: string;
  logo?: string;
  description?: string;
};

type ApiExperience = {
  _id: string;
  role: string;
  organization: string;
  startDate: string;
  endDate?: string;
  location?: string;
  summary?: string;
  highlights?: string[];
};

type ApiEducation = {
  _id: string;
  qualification: string;
  institution: string;
  startDate: string;
  endDate?: string;
  location?: string;
  summary?: string;
};

type ApiCertification = {
  _id: string;
  title: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
  summary?: string;
};

type ApiService = {
  _id: string;
  slug: string;
  title: string;
  description: string;
  features?: string[];
  icon?: string;
  imageUrl?: string;
};

type ApiPost = {
  _id: string;
  slug: string;
  title: string;
  excerpt: string;
  content?: {
    type: string;
    text?: string;
    items?: string[];
    language?: string;
    code?: string;
  }[];
  category?: { name?: string } | string | null;
  tags?: string[];
  publishedAt?: string;
  createdAt?: string;
};

type ApiResume = {
  available?: boolean;
  fileUrl?: string;
  updatedAt?: string;
  currentVersionId?: string;
};

export const VERIFIED_IDENTITY = {
  name: "Abhishek Dhiman",
  title: "Full Stack Developer",
};

export const EMPTY_ABOUT: AboutContent = {
  introduction: "",
  background: "",
  developmentInterests: "",
  technicalInterests: "",
  careerGoals: "",
  journey: "",
};

const SOCIAL_PLATFORMS: SocialPlatform[] = [
  "github",
  "linkedin",
  "x",
  "mail",
  "website",
];

function mapSocialPlatform(value: string): SocialPlatform {
  return SOCIAL_PLATFORMS.includes(value as SocialPlatform)
    ? (value as SocialPlatform)
    : "website";
}

function mapProfile(data: ApiProfile): Profile {
  if (!data) {
    // The database has no profile yet. Keep only the verified identity and
    // leave everything else empty instead of inventing content.
    return {
      ...VERIFIED_IDENTITY,
      shortBio: "",
      socials: [],
      about: EMPTY_ABOUT,
    };
  }

  const socials: SocialLink[] = (data.socials ?? []).map((social) => ({
    label: social.label,
    href: social.href,
    platform: mapSocialPlatform(social.platform),
  }));

  return {
    name: data.name || VERIFIED_IDENTITY.name,
    title: data.title || VERIFIED_IDENTITY.title,
    shortBio: data.shortBio ?? "",
    profileImage: data.profileImage || undefined,
    socials,
    about: { ...EMPTY_ABOUT, ...data.about },
  };
}

function mapProject(item: ApiProject): Project {
  return {
    slug: item.slug,
    title: item.title,
    summary: item.summary,
    description: item.description,
    category: item.category,
    technologies: item.technologies ?? [],
    features: item.features ?? [],
    featured: Boolean(item.featured),
    isDemo: false,
    coverImage: item.coverImage || undefined,
    screenshots: (item.screenshots ?? []).map((shot) => ({
      alt: shot.alt,
      src: shot.src || undefined,
    })),
    githubUrl: item.githubUrl || undefined,
    liveUrl: item.liveUrl || undefined,
  };
}

const SKILL_CATEGORY_META: { id: string; title: string; description: string }[] = [
  { id: "frontend", title: "Frontend", description: "Building responsive, accessible interfaces." },
  { id: "backend", title: "Backend", description: "Designing server logic and REST APIs." },
  { id: "database", title: "Database", description: "Modeling and querying application data." },
  { id: "programming", title: "Programming", description: "Core languages and problem solving." },
  { id: "tools", title: "Tools", description: "Everyday development workflow." },
  { id: "animation", title: "Animation", description: "Motion libraries for smooth web experiences." },
  { id: "other", title: "Other Skills", description: "Practices that improve every project." },
];

function mapSkills(items: ApiSkill[]): SkillCategory[] {
  const grouped = new Map<string, SkillItem[]>();
  for (const item of items) {
    const list = grouped.get(item.category) ?? [];
    if (!list.some((skill) => skill.name === item.name)) {
      list.push({
        id: item._id,
        name: item.name,
        description: item.description ?? "",
        logo: item.logo || undefined,
      });
    }
    grouped.set(item.category, list);
  }

  return SKILL_CATEGORY_META.filter(
    (meta) => (grouped.get(meta.id)?.length ?? 0) > 0,
  ).map((meta) => ({
    ...meta,
    skills: grouped.get(meta.id) ?? [],
    isDemo: false,
  }));
}

function mapExperience(item: ApiExperience): ExperienceEntry {
  return {
    id: item._id,
    role: item.role,
    organization: item.organization,
    startDate: item.startDate,
    endDate: item.endDate || undefined,
    location: item.location || undefined,
    summary: item.summary ?? "",
    highlights: item.highlights ?? [],
  };
}

function mapEducation(item: ApiEducation): EducationEntry {
  return {
    id: item._id,
    qualification: item.qualification,
    institution: item.institution,
    startDate: item.startDate,
    endDate: item.endDate || undefined,
    location: item.location || undefined,
    summary: item.summary || undefined,
  };
}

function mapCertification(item: ApiCertification): CertificationEntry {
  return {
    id: item._id,
    title: item.title,
    issuer: item.issuer,
    issueDate: item.issueDate,
    expiryDate: item.expiryDate || undefined,
    credentialId: item.credentialId || undefined,
    credentialUrl: item.credentialUrl || undefined,
    summary: item.summary || undefined,
  };
}

function mapServiceIcon(value: string | undefined): ServiceIconName {
  const icons: ServiceIconName[] = [
    "fullstack",
    "frontend",
    "backend",
    "api",
    "performance",
    "maintenance",
  ];
  return icons.includes(value as ServiceIconName)
    ? (value as ServiceIconName)
    : "fullstack";
}

function mapService(item: ApiService): Service {
  return {
    slug: item.slug,
    title: item.title,
    description: item.description,
    features: item.features ?? [],
    icon: mapServiceIcon(item.icon),
    imageUrl: item.imageUrl || undefined,
  };
}

function mapBlocks(
  blocks: NonNullable<ApiPost["content"]>,
): BlogBlock[] {
  const mapped: BlogBlock[] = [];
  for (const block of blocks) {
    if (block.type === "heading" && block.text) {
      mapped.push({ type: "heading", text: block.text });
    } else if (block.type === "list" && block.items && block.items.length > 0) {
      mapped.push({ type: "list", items: block.items });
    } else if (block.type === "code" && block.code) {
      mapped.push({ type: "code", language: block.language || "text", code: block.code });
    } else if (block.type === "paragraph" && block.text) {
      mapped.push({ type: "paragraph", text: block.text });
    }
  }
  return mapped;
}

function mapPost(item: ApiPost): BlogPost {
  const dateValue = item.publishedAt || item.createdAt || "";
  const publishedAt = dateValue ? dateValue.slice(0, 10) : "";

  return {
    slug: item.slug,
    title: item.title,
    excerpt: item.excerpt,
    category:
      typeof item.category === "object" && item.category?.name
        ? item.category.name
        : "General",
    tags: item.tags ?? [],
    publishedAt,
    content: mapBlocks(item.content ?? []),
    isDemo: false,
  };
}

/** Frontend portfolio data source backed by the Express API. */
export const apiPortfolioService: PortfolioService = {
  async getProfile() {
    try {
      return mapProfile(await apiGet<ApiProfile>("/profile"));
    } catch {
      return {
        ...VERIFIED_IDENTITY,
        shortBio: "",
        socials: [],
        about: EMPTY_ABOUT,
      };
    }
  },

  async getProjects() {
    try {
      const items = await apiGet<ApiProject[]>(
        "/projects?limit=100&sort=order&order=asc",
      );
      return items.map(mapProject);
    } catch {
      return [];
    }
  },

  async getFeaturedProjects() {
    try {
      const items = await apiGet<ApiProject[]>(
        "/projects?limit=6&featured=true&sort=order&order=asc",
      );
      return items.map(mapProject);
    } catch {
      return [];
    }
  },

  async getProjectBySlug(slug) {
    try {
      return mapProject(
        await apiGet<ApiProject>(`/projects/${encodeURIComponent(slug)}`),
      );
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 404) {
        return null;
      }
      // Do not turn a server or network error into "Page not found".
      throw error;
    }
  },

  async getSkillCategories() {
    try {
      const items = await apiGet<ApiSkill[]>(
        "/skills?limit=100&sort=category&order=asc",
      );
      return mapSkills(items);
    } catch {
      return [];
    }
  },

  async getExperience() {
    try {
      const items = await apiGet<ApiExperience[]>(
        "/experience?limit=100&sort=order&order=asc",
      );
      return items.map(mapExperience);
    } catch {
      return [];
    }
  },

  async getEducation() {
    try {
      const items = await apiGet<ApiEducation[]>(
        "/education?limit=100&sort=order&order=asc",
      );
      return items.map(mapEducation);
    } catch {
      return [];
    }
  },

  async getCertifications() {
    try {
      const items = await apiGet<ApiCertification[]>(
        "/certification?limit=100&sort=order&order=asc",
      );
      return items.map(mapCertification);
    } catch {
      return [];
    }
  },

  async getServices() {
    try {
      const items = await apiGet<ApiService[]>(
        "/services?limit=100&sort=order&order=asc",
      );
      return items.map(mapService);
    } catch {
      return [];
    }
  },

  async getPosts() {
    try {
      const items = await apiGet<ApiPost[]>(
        "/blog/posts?limit=100&sort=publishedAt&order=desc",
      );
      return items.map(mapPost);
    } catch {
      return [];
    }
  },

  async getPostBySlug(slug) {
    try {
      return mapPost(
        await apiGet<ApiPost>(`/blog/posts/${encodeURIComponent(slug)}`),
      );
    } catch {
      return null;
    }
  },

  async getResume(): Promise<ResumeInfo> {
    try {
      const data = await apiGet<ApiResume>("/resume");
      const versionId = data.currentVersionId || "";
      const fileUrl = versionId
        ? `/resume-file/${versionId}`
        : data.fileUrl || undefined;
      return {
        available: Boolean(data.available),
        fileUrl,
        downloadUrl: versionId
          ? `/resume-file/${versionId}?download=1`
          : fileUrl,
        updatedAt: data.updatedAt || undefined,
      };
    } catch {
      return { available: false };
    }
  },
};
