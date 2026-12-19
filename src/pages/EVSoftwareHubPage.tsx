import { ArrowRight, LayoutGrid, Puzzle } from 'lucide-react'
import { Container } from '@/components/shared/Container'
import { SectionHeader } from '@/components/shared/SectionHeader'
import { Card } from '@/components/shared/Card'
import { Link } from '@/components/shared/Link'
import tools from '@/data/evlab-tools.json'
import plugins from '@/data/registries/plugins.json'

const count = (v: unknown) => (Array.isArray(v) ? v.length : Object.keys(v as object).length)

const CHOICES = [
  {
    to: '/ev-software/tools',
    icon: LayoutGrid,
    accent: '#6366f1',
    title: 'EV Software',
    text: 'Engineering tools built by EVLab that run in your browser: WTP and STP design, WaterFlow, GIS, Mini CAD, BOQ, BIM, Sheet and Project Planner.',
    meta: `${count(tools)} tools`,
    cta: 'Browse software',
  },
  {
    to: '/plugins',
    icon: Puzzle,
    accent: '#f97316',
    title: 'Plugins',
    text: 'Plugins and tool packs for the software you already use: SketchUp, AutoCAD, Civil 3D and Revit. Preview them and download.',
    meta: `${count(plugins)} plugin groups`,
    cta: 'Browse plugins',
  },
]

/** Entry page: one nav item, two clearly separate destinations. */
export function EVSoftwareHubPage() {
  return (
    <Container size="lg" className="py-16">
      <SectionHeader
        badge="Software & Plugins"
        badgeVariant="blue"
        title="What are you looking for?"
        description="EVLab software and plugins live on separate pages. Pick the one you need."
        align="left"
      />
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {CHOICES.map(({ to, icon: Icon, accent, title, text, meta, cta }) => (
          <Link key={to} to={to} className="group block">
            <Card padding="lg" hoverable className="h-full">
              <span
                className="flex h-12 w-12 items-center justify-center rounded-xl"
                style={{ background: `${accent}22`, color: accent }}
              >
                <Icon size={24} />
              </span>
              <h2 className="mt-5 font-display text-2xl font-bold text-[var(--text-primary)]">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{text}</p>
              <p className="mt-4 font-mono text-xs text-[var(--text-muted)]">{meta}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold" style={{ color: accent }}>
                {cta}
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </span>
            </Card>
          </Link>
        ))}
      </div>
    </Container>
  )
}
