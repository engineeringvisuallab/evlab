export interface NavSection {
  section: string
  label: string
  path: string
  /** Extra path prefixes that should light this item up as active. */
  match?: string[]
  /** false = searchable (Ctrl+K) but not shown in the top bar / mobile menu. */
  inNav?: boolean
}

/** Single source of truth for top-level ecosystem navigation, in reference-design order. */
export const NAV_SECTIONS: NavSection[] = [
  { section: 'home', label: 'Home', path: '/' },
  { section: 'career-roadmap', label: 'Career Roadmap', path: '/career-roadmap' },
  { section: 'evcity', label: 'EVCity', path: '/evcity' },
  { section: 'learn', label: 'Learn & Resources', path: '/learn', match: ['/resources'] },
  { section: 'engineers', label: 'The Engineers', path: '/engineers' },
  { section: 'projects', label: 'Projects', path: '/projects' },
  { section: 'ev-software', label: 'Software & Plugins', path: '/ev-software', match: ['/plugins', '/software'] },
  { section: 'about', label: 'About', path: '/about' },
  // Still reachable by search and by direct links, but not crowding the header.
  { section: 'resources', label: 'Resources', path: '/resources', inNav: false },
  { section: 'plugins', label: 'Plugins', path: '/plugins', inNav: false },
  { section: 'work', label: 'Work With Us', path: '/work', inNav: false },
]

/** What the header and mobile menu actually show. */
export const NAV_LINKS: NavSection[] = NAV_SECTIONS.filter((n) => n.inNav !== false)

export const isNavActive = (current: string, n: NavSection, isActive: (c: string, t: string) => boolean) =>
  isActive(current, n.path) || (n.match ?? []).some((m) => isActive(current, m))
