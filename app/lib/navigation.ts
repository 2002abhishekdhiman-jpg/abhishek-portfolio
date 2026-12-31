export type NavLink = {
  label: string;
  href: string;
  /** Links shown in a dropdown under this item. */
  children?: NavLink[];
};

/** Links shown in the desktop navigation. */
export const navLinks: NavLink[] = [
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Skills", href: "/skills" },
  {
    label: "Achievements",
    href: "/education",
    children: [
      { label: "Education", href: "/education" },
      { label: "Experience", href: "/experience" },
      { label: "Certification", href: "/certification" },
    ],
  },
  { label: "Blog", href: "/blog" },
];

/** Every public page. Used by the mobile menu and the footer. */
export const allRoutes: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Skills", href: "/skills" },
  { label: "Experience", href: "/experience" },
  { label: "Education", href: "/education" },
  { label: "Certification", href: "/certification" },
  { label: "Services", href: "/services" },
  { label: "Blog", href: "/blog" },
  { label: "Resume", href: "/resume" },
  { label: "Contact", href: "/contact" },
];

export const contactLink: NavLink = {
  label: "Get in touch",
  href: "/contact",
};
