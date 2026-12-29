import {
  Code2,
  Gauge,
  LayoutTemplate,
  Plug,
  Server,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { ServiceIconName } from "@/types/portfolio";

const icons: Record<ServiceIconName, LucideIcon> = {
  fullstack: Code2,
  frontend: LayoutTemplate,
  backend: Server,
  api: Plug,
  performance: Gauge,
  maintenance: Wrench,
};

export function ServiceIcon({
  name,
  className,
}: {
  name: ServiceIconName;
  className?: string;
}) {
  const Icon = icons[name];
  return <Icon aria-hidden="true" className={className} />;
}
