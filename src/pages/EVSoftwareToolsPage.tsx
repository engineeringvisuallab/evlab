import type React from 'react'
import { ArrowLeft, ExternalLink, Box, Calculator, Calendar, Droplets, FileText, Layers, Map as MapIcon, PenTool, Route, Table, Waves } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Container } from '@/components/shared/Container'
import { SectionHeader } from '@/components/shared/SectionHeader'
import { Card } from '@/components/shared/Card'
import { Link } from '@/components/shared/Link'
import toolsJson from '@/data/evlab-tools.json'
import { toolUrl, softwarePageUrl } from '@/data/softwareSite'

interface Tool {
  id: string
  name: string
  shortName: string
  tagline: string
  field: string
  status: string
  route: string
  icon: string
  accent: string
}

const ICONS: Record<string, LucideIcon> = {
  Droplets, Waves, PenTool, Box, Map: MapIcon, Calculator, Table2: Table, GanttChartSquare: Calendar,
  Route, FileText, Layers,
}
const ACCENTS: Record<string, string> = {
  cyan: '#22d3ee', emerald: '#34d399', warning: '#f59e0b', blue: '#60a5fa', purple: '#a78bfa',
}

const TOOLS = Object.values(toolsJson) as Tool[]

/** Opens the tool on the software website (new tab). Not clickable until a URL is set. */
function CardLink({ route, children }: { route: string; children: React.ReactNode }) {
  const url = toolUrl(route)
  if (url) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="group block">
        {children}
      </a>
    )
  }
  return <div className="block cursor-default opacity-80">{children}</div>
}

/** Plain catalogue of EVLab's software tools: a normal website page. */
export function EVSoftwareToolsPage() {
  return (
    <Container size="lg" className="py-16">
      <Link
        to="/ev-software"
        className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft size={15} /> Software & Plugins
      </Link>
      <SectionHeader
        badge="EV Software"
        badgeVariant="blue"
        title="EVLab engineering software"
        description="Free, open-source engineering tools that run in your browser."
        align="left"
      />

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((t) => {
          const Icon = ICONS[t.icon] ?? Box
          const color = ACCENTS[t.accent] ?? '#60a5fa'
          return (
            <CardLink key={t.id} route={t.route}>
              <Card padding="md" hoverable className="h-full">
                <div className="flex items-center justify-between">
                  <span
                    className="flex h-11 w-11 items-center justify-center rounded-xl"
                    style={{ background: `${color}22`, color }}
                  >
                    <Icon size={22} />
                  </span>
                  <span className="rounded-full border border-[var(--border-color)] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-[var(--text-muted)]">
                    {t.status}
                  </span>
                </div>
                <h2 className="mt-4 font-display text-lg font-bold text-[var(--text-primary)]">{t.shortName}</h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{t.tagline}</p>
                <p className="mt-3 text-xs text-[var(--text-muted)]">{t.field}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color }}>
                  {toolUrl(t.route) ? (
                    <>
                      Open
                      <ExternalLink size={14} />
                    </>
                  ) : (
                    'Coming soon'
                  )}
                </span>
              </Card>
            </CardLink>
          )
        })}
      </div>

      {softwarePageUrl('workspace') && (
        <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <a href={softwarePageUrl('workspace')!} className="font-semibold text-[var(--accent-blue)] hover:underline">
            Open the EV Software workspace
          </a>
          <a href={softwarePageUrl('about')!} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline">
            How the tools connect
          </a>
        </div>
      )}
    </Container>
  )
}
