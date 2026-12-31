import type { ComponentType } from "react";
import {
  SiBootstrap,
  SiCss,
  SiExpress,
  SiGit,
  SiGithub,
  SiGreensock,
  SiHtml5,
  SiIntellijidea,
  SiJavascript,
  SiMongodb,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiReact,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
} from "react-icons/si";
import { FaJava } from "react-icons/fa6";
import { VscVscode } from "react-icons/vsc";

export type SkillCategoryValue =
  | "frontend"
  | "backend"
  | "database"
  | "programming"
  | "tools"
  | "animation"
  | "other";

export const SKILL_CATEGORY_LABELS: Record<SkillCategoryValue, string> = {
  frontend: "Frontend",
  backend: "Backend",
  database: "Database",
  programming: "Programming",
  tools: "Tools",
  animation: "Animation",
  other: "Other",
};

export type TechCatalogItem = {
  key: string;
  name: string;
  category: SkillCategoryValue;
  description: string;
  colorClass: string;
  aliases?: string[];
  icon: ComponentType<{ className?: string }>;
};

/** Tech list that matches the logos in the home page marquee. */
export const TECH_CATALOG: TechCatalogItem[] = [
  {
    key: "html",
    name: "HTML",
    category: "frontend",
    description: "Markup language for structuring web pages.",
    colorClass: "text-[#E34F26]",
    aliases: ["html5"],
    icon: SiHtml5,
  },
  {
    key: "css",
    name: "CSS",
    category: "frontend",
    description: "Stylesheet language for layout and visual design.",
    colorClass: "text-[#1572B6]",
    aliases: ["css3"],
    icon: SiCss,
  },
  {
    key: "javascript",
    name: "JavaScript",
    category: "programming",
    description: "Programming language for interactive web experiences.",
    colorClass: "text-[#F7DF1E]",
    aliases: ["js"],
    icon: SiJavascript,
  },
  {
    key: "java",
    name: "Java",
    category: "programming",
    description: "Object-oriented programming language for backend systems.",
    colorClass: "text-[#ED8B00]",
    icon: FaJava,
  },
  {
    key: "typescript",
    name: "TypeScript",
    category: "programming",
    description: "Typed superset of JavaScript for reliable apps.",
    colorClass: "text-[#3178C6]",
    aliases: ["ts"],
    icon: SiTypescript,
  },
  {
    key: "react",
    name: "React",
    category: "frontend",
    description: "Frontend library for building component-based interfaces.",
    colorClass: "text-[#61DAFB]",
    aliases: ["reactjs", "react.js"],
    icon: SiReact,
  },
  {
    key: "node",
    name: "Node",
    category: "backend",
    description: "JavaScript runtime for building server-side applications.",
    colorClass: "text-[#339933]",
    aliases: ["nodejs", "node.js"],
    icon: SiNodedotjs,
  },
  {
    key: "next",
    name: "Next",
    category: "frontend",
    description: "React framework for fast, server-rendered web apps.",
    colorClass: "text-foreground",
    aliases: ["nextjs", "next.js"],
    icon: SiNextdotjs,
  },
  {
    key: "express",
    name: "Express",
    category: "backend",
    description: "Minimal Node.js framework for REST APIs.",
    colorClass: "text-foreground",
    aliases: ["expressjs", "express.js"],
    icon: SiExpress,
  },
  {
    key: "gsap",
    name: "GSAP",
    category: "animation",
    description: "Animation library for smooth, high-performance motion.",
    colorClass: "text-[#88CE02]",
    aliases: ["greensock"],
    icon: SiGreensock,
  },
  {
    key: "tailwind",
    name: "Tailwind",
    category: "frontend",
    description: "Utility-first CSS framework for fast UI development.",
    colorClass: "text-[#06B6D4]",
    aliases: ["tailwindcss", "tailwind css"],
    icon: SiTailwindcss,
  },
  {
    key: "bootstrap",
    name: "Bootstrap",
    category: "frontend",
    description: "Responsive CSS framework with ready-made components.",
    colorClass: "text-[#7952B3]",
    icon: SiBootstrap,
  },
  {
    key: "mongodb",
    name: "MongoDB",
    category: "database",
    description: "NoSQL document database for flexible data storage.",
    colorClass: "text-[#47A248]",
    aliases: ["mongo"],
    icon: SiMongodb,
  },
  {
    key: "sql",
    name: "SQL",
    category: "database",
    description: "Relational database for structured data and queries.",
    colorClass: "text-[#4479A1]",
    aliases: ["mysql", "sql database"],
    icon: SiMysql,
  },
  {
    key: "vercel",
    name: "Vercel",
    category: "tools",
    description: "Cloud platform for deploying and hosting web apps.",
    colorClass: "text-foreground",
    icon: SiVercel,
  },
  {
    key: "git",
    name: "Git",
    category: "tools",
    description: "Version control system for tracking code changes.",
    colorClass: "text-[#F05032]",
    icon: SiGit,
  },
  {
    key: "github",
    name: "GitHub",
    category: "tools",
    description: "Platform for hosting code and collaboration.",
    colorClass: "text-foreground",
    icon: SiGithub,
  },
  {
    key: "vscode",
    name: "VS Code",
    category: "tools",
    description: "Code editor for writing and debugging projects.",
    colorClass: "text-[#007ACC]",
    aliases: ["vscode", "visual studio code"],
    icon: VscVscode,
  },
  {
    key: "intellij",
    name: "IntelliJ",
    category: "tools",
    description: "IDE for Java and full-stack development.",
    colorClass: "text-[#FE315D]",
    aliases: ["intellij idea"],
    icon: SiIntellijidea,
  },
];

function normalize(value: string) {
  return value.trim().toLowerCase();
}

export function findTechByKey(key?: string | null) {
  if (!key) return undefined;
  const normalized = normalize(key);
  return TECH_CATALOG.find((item) => item.key === normalized);
}

export function findTechByName(name?: string | null) {
  if (!name) return undefined;
  const normalized = normalize(name);
  return TECH_CATALOG.find(
    (item) =>
      normalize(item.name) === normalized ||
      item.key === normalized ||
      (item.aliases ?? []).some((alias) => alias === normalized),
  );
}
