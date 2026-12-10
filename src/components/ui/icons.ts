/**
 * The icon set used by the site (design-system.md §13), from lucide-static 0.577.0
 * (decision G4-A: last version that still has the LinkedIn and GitHub icons).
 * Only icons listed here end up in the page. Imported as raw SVG text at build time.
 */
import arrowRight from 'lucide-static/icons/arrow-right.svg?raw';
import arrowUp from 'lucide-static/icons/arrow-up.svg?raw';
import briefcase from 'lucide-static/icons/briefcase.svg?raw';
import check from 'lucide-static/icons/check.svg?raw';
import chevronLeft from 'lucide-static/icons/chevron-left.svg?raw';
import chevronRight from 'lucide-static/icons/chevron-right.svg?raw';
import circleAlert from 'lucide-static/icons/circle-alert.svg?raw';
import download from 'lucide-static/icons/download.svg?raw';
import github from 'lucide-static/icons/github.svg?raw';
import globe from 'lucide-static/icons/globe.svg?raw';
import graduationCap from 'lucide-static/icons/graduation-cap.svg?raw';
import image from 'lucide-static/icons/image.svg?raw';
import linkedin from 'lucide-static/icons/linkedin.svg?raw';
import loaderCircle from 'lucide-static/icons/loader-circle.svg?raw';
import mail from 'lucide-static/icons/mail.svg?raw';
import mapPin from 'lucide-static/icons/map-pin.svg?raw';
import menu from 'lucide-static/icons/menu.svg?raw';
import moon from 'lucide-static/icons/moon.svg?raw';
import phone from 'lucide-static/icons/phone.svg?raw';
import send from 'lucide-static/icons/send.svg?raw';
import sun from 'lucide-static/icons/sun.svg?raw';
import x from 'lucide-static/icons/x.svg?raw';

export const icons = {
  'arrow-right': arrowRight,
  'arrow-up': arrowUp,
  briefcase,
  check,
  'chevron-left': chevronLeft,
  'chevron-right': chevronRight,
  'circle-alert': circleAlert,
  download,
  github,
  globe,
  'graduation-cap': graduationCap,
  image,
  linkedin,
  'loader-circle': loaderCircle,
  mail,
  'map-pin': mapPin,
  menu,
  moon,
  phone,
  send,
  sun,
  x,
} as const;

export type IconName = keyof typeof icons;

/** Icons that point in a direction and must be mirrored in right-to-left pages (Arabic-ready). */
export const DIRECTIONAL_ICONS: ReadonlySet<IconName> = new Set(['arrow-right', 'chevron-left', 'chevron-right']);
