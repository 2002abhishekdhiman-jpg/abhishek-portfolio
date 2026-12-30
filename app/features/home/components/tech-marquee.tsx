import * as React from "react";
import { Marquee } from "@/components/ui/marquee";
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

const items: { icon: React.ComponentType<{ className?: string }>; colorClass: string; label: string }[] = [
  { icon: SiHtml5, colorClass: "text-[#E34F26]", label: "HTML" },
  { icon: SiCss, colorClass: "text-[#1572B6]", label: "CSS" },
  { icon: SiJavascript, colorClass: "text-[#F7DF1E]", label: "JavaScript" },
  { icon: FaJava, colorClass: "text-[#ED8B00]", label: "Java" },
  { icon: SiTypescript, colorClass: "text-[#3178C6]", label: "TypeScript" },
  { icon: SiReact, colorClass: "text-[#61DAFB]", label: "React" },
  { icon: SiNodedotjs, colorClass: "text-[#339933]", label: "Node" },
  { icon: SiNextdotjs, colorClass: "text-foreground", label: "Next" },
  { icon: SiExpress, colorClass: "text-foreground", label: "Express" },
  { icon: SiGreensock, colorClass: "text-[#88CE02]", label: "GSAP" },
  { icon: SiTailwindcss, colorClass: "text-[#06B6D4]", label: "Tailwind" },
  { icon: SiBootstrap, colorClass: "text-[#7952B3]", label: "Bootstrap" },
  { icon: SiMongodb, colorClass: "text-[#47A248]", label: "MongoDB" },
  { icon: SiMysql, colorClass: "text-[#4479A1]", label: "SQL" },
  { icon: SiVercel, colorClass: "text-foreground", label: "Vercel" },
  { icon: SiGit, colorClass: "text-[#F05032]", label: "Git" },
  { icon: SiGithub, colorClass: "text-foreground", label: "GitHub" },
  { icon: VscVscode, colorClass: "text-[#007ACC]", label: "VS Code" },
  { icon: SiIntellijidea, colorClass: "text-[#FE315D]", label: "IntelliJ" },
];

export function TechMarquee() {
  return (
    <div className="border-b border-border bg-background py-6">
      <Marquee speed={40} pauseOnHover>
        {items.map(({ icon: Icon, colorClass, label }) => (
          <div
            key={label}
            className="relative mx-8 flex items-center gap-3"
          >
            <Icon className={`h-8 w-8 ${colorClass}`} />
            <span className="text-sm font-medium text-muted-foreground">{label}</span>
          </div>
        ))}
      </Marquee>
    </div>
  );
}