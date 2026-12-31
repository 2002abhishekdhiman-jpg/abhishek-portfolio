import {
  Award,
  BarChart3,
  Briefcase,
  FileDown,
  FileText,
  FolderGit2,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  Layers,
  Quote,
  Send,
  Settings,
  Sparkles,
  UserRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Hidden from editors. The API also enforces this on the server. */
  adminOnly?: boolean;
};

export type AdminNavGroup = {
  label: string;
  items: AdminNavItem[];
};

export const adminNavGroups: AdminNavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Content",
    items: [
      { label: "Profile", href: "/admin/profile", icon: UserRound },
      { label: "Projects", href: "/admin/projects", icon: FolderGit2 },
      { label: "Skills", href: "/admin/skills", icon: Wrench },
      { label: "Experience", href: "/admin/experience", icon: Briefcase },
      { label: "Education", href: "/admin/education", icon: GraduationCap },
      { label: "Certification", href: "/admin/certification", icon: Award },
      { label: "Services", href: "/admin/services", icon: Layers },
      { label: "Testimonials", href: "/admin/testimonials", icon: Quote },
      { label: "Blog", href: "/admin/blog", icon: FileText },
      { label: "Resume", href: "/admin/resume", icon: FileDown },
    ],
  },
  {
    label: "Inbox",
    items: [
      { label: "Messages", href: "/admin/messages", icon: Inbox, adminOnly: true },
      { label: "Send Mail", href: "/admin/mail", icon: Send, adminOnly: true },
    ],
  },
  {
    label: "Insights",
    items: [
      { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
      { label: "AI Studio", href: "/admin/ai-studio", icon: Sparkles },
    ],
  },
  {
    label: "System",
    items: [{ label: "Settings", href: "/admin/settings", icon: Settings, adminOnly: true }],
  },
];

export const adminPageLabels: Record<string, string> = {
  dashboard: "Dashboard",
  login: "Sign in",
  profile: "Profile",
  projects: "Projects",
  skills: "Skills",
  experience: "Experience",
  education: "Education",
  certification: "Certification",
  services: "Services",
  testimonials: "Testimonials",
  blog: "Blog",
  messages: "Messages",
  mail: "Send Mail",
  resume: "Resume",
  "ai-studio": "AI Studio",
  analytics: "Analytics",
  settings: "Settings",
};
