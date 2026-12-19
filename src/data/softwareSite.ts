/**
 * Where the EVLab software tools live: on a separate software website.
 *
 * Set SOFTWARE_SITE_URL to that website's address and every tool card on the
 * Software page (and the "Open" buttons in the EV Software Workspace) opens
 * `${SOFTWARE_SITE_URL}/<tool>` in a new tab.
 *
 * While SOFTWARE_SITE_URL is empty, the cards show "Coming soon" and do not
 * link anywhere.
 *
 * The Plugin Hub is on the same website, at `${SOFTWARE_SITE_URL}/plugins`.
 *
 * If one tool has a different address on that site, add it to TOOL_URLS.
 * See SOFTWARE_SITE_HANDOFF.md in the project root for the full steps.
 */
export const SOFTWARE_SITE_URL: string = 'https://engineeringvisuallab.github.io/engineering-visual-softwares'

/** Optional full-URL override per tool route, e.g. { wtp: 'https://wtp.yourdomain.com' } */
export const TOOL_URLS: Record<string, string> = {}

/** The tool's address on the software website, or null if none is set yet. */
export function toolUrl(route: string): string | null {
  const override = TOOL_URLS[route]
  if (override) return override
  const base = SOFTWARE_SITE_URL.replace(/\/+$/, '')
  return base ? `${base}/${route}` : null
}

/** Opens a tool on the software website in a new tab (does nothing until a URL is set). */
export function openTool(route: string) {
  const url = toolUrl(route)
  if (url) window.open(url, '_blank', 'noopener,noreferrer')
}

/** Any page of the software website (e.g. 'plugins', 'workspace/audit'), or null until SOFTWARE_SITE_URL is set. */
export function softwarePageUrl(path: string): string | null {
  const base = SOFTWARE_SITE_URL.replace(/\/+$/, '')
  return base ? `${base}/${path.replace(/^\/+/, '')}` : null
}

/** The Plugin Hub (on the same website). */
export const pluginsUrl = () => softwarePageUrl('plugins')
