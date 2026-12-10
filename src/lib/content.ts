/**
 * Typed access to the approved website text (content/site-content.json).
 * Rule (CLAUDE.md §2): every text on the site comes from that file. Do not hard-code copy in components.
 */
import raw from '../../content/site-content.json';

export interface Person {
  fullName: string;
  shortName: string;
  title: string;
  email: string;
  phoneDisplay: string;
  phoneHref: string;
  location: string;
  linkedin: string;
  github: string;
  photo: { light: string; dark: string; alt: string };
  cvFile: string;
}

export interface NavLink {
  label: string;
  /** Section id without "#", e.g. "about". */
  target: string;
}

export interface Fact {
  value: string;
  label: string;
}

export interface UiText {
  skipLink: string;
  nav: { ariaLabel: string; links: NavLink[]; openMenu: string; closeMenu: string };
  theme: { toDark: string; toLight: string };
  social: { linkedin: string; github: string; email: string };
  heroOverline: string;
  heroIntro: string;
  downloadCv: string;
  contactMe: string;
  about: { label: string; title: string; facts: Fact[]; strengthsTitle: string };
  experience: { label: string; title: string; systemsLabel: string; currentBadge: string };
  projects: {
    label: string;
    title: string;
    subtitle: string;
    filterAll: string;
    viewDetails: string;
    placeholder: string;
    modal: {
      overview: string;
      capabilities: string;
      purpose: string;
      close: string;
      previous: string;
      next: string;
    };
  };
  skills: { label: string; title: string; subtitle: string };
  education: { label: string; title: string; languagesTitle: string };
  contact: {
    label: string;
    title: string;
    subtitle: string;
    listLabels: { email: string; phone: string; linkedin: string; github: string; location: string };
    formTitle: string;
    fields: { name: string; email: string; message: string };
    submit: string;
    sending: string;
    privacy: string;
    success: string;
    failure: string;
    errors: { name: string; email: string; message: string };
  };
  footer: { copyright: string; backToTop: string };
  notFound: { title: string; text: string; home: string };
  meta: { title: string; description: string; ogImage: string; lang: string };
}

export interface ExperienceRole {
  title: string;
  company: string;
  period: string;
  location: string;
  current: boolean;
  summary: string;
  /** Project ids, in display order. */
  projects: string[];
}

export interface Project {
  id: string;
  name: string;
  category: string;
  description: string;
  capabilities: string[];
  businessPurpose: string;
  role: string;
  period: string;
  company: string;
  /** Path under assets/ once the owner provides a real screenshot; null = placeholder. */
  image: string | null;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface Education {
  degree: string;
  faculty: string;
  university: string;
  period: string;
  location: string;
  description: string;
}

export interface Language {
  name: string;
  level: string;
}

export interface SiteContent {
  person: Person;
  ui: UiText;
  profile: string;
  strengths: string[];
  experience: ExperienceRole[];
  projectCategories: string[];
  projects: Project[];
  featuredProjects: string[];
  skills: SkillGroup[];
  education: Education;
  languages: Language[];
}

export const content: SiteContent = raw;

export function getProject(id: string): Project | undefined {
  return content.projects.find((p) => p.id === id);
}

/**
 * Turns a content path ("assets/cv/x.pdf") into a site URL ("/cv/x.pdf").
 * assets/ is Astro's public folder (decision I1), so it is served from the site root,
 * under the base path when the site lives in a sub-folder (e.g. GitHub Pages "/mh-portfolio/").
 */
export function assetUrl(jsonPath: string, base: string = import.meta.env.BASE_URL): string {
  const path = jsonPath.replace(/^\/?assets\//, '').replace(/^\//, '');
  const prefix = base.endsWith('/') ? base : `${base}/`;
  return `${prefix}${path}`;
}
