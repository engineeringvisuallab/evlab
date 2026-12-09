import { useEffect } from 'react'
import type { FC } from 'react'
import { animate, motion, useMotionValue } from 'motion/react'
import {
  ArrowRight,
  Building,
  Compass,
  FileText,
  Gamepad2,
  GraduationCap,
  Info,
  LayoutGrid,
  Puzzle,
  Briefcase,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from '@/components/shared/Link'
import {
  CityVisual,
  EngineersVisual,
  LearnVisual,
  PluginVisual,
  ProjectsVisual,
  ResourcesVisual,
  RoadmapVisual,
  SoftwareVisual,
  type VisualProps,
} from '@/components/home/ScrollVisuals'
import { ENGINEERS } from '@/data/engineers'
import roadmapTree from '@/data/roadmap-tree.json'
import plugins from '@/data/registries/plugins.json'
import courses from '@/data/registries/courses.json'
import standards from '@/data/registries/standards.json'
import projects from '@/data/registries/projects.json'
import tools from '@/data/evlab-tools.json'
import type { NavSection } from '@/components/layout/navConfig'

type Named = { name: string }
const names = (o: unknown, ids?: string[]) => {
  const r = o as Record<string, Named>
  return (ids ? ids.map((i) => r[i]).filter(Boolean) : Object.values(r)).map((x) => x.name)
}

interface Preview {
  icon: LucideIcon
  accent: string
  tagline: string
  points: string[]
  Visual?: FC<VisualProps>
  soon?: boolean
}

const PREVIEWS: Record<string, Preview> = {
  'career-roadmap': {
    icon: Compass,
    accent: '#a855f7',
    tagline: 'Pick a discipline and see the path from skills to career.',
    points: (roadmapTree as { title: string }[]).slice(0, 4).map((f) => f.title),
    Visual: RoadmapVisual,
  },
  evcity: {
    icon: Gamepad2,
    accent: '#3b82f6',
    tagline: 'A game that is an engineering simulation. Build a city that runs on real rules.',
    points: ['Place water, roads, power and plants', 'Watch the city grow', 'Plays in your browser'],
    Visual: CityVisual,
  },
  learn: {
    icon: GraduationCap,
    accent: '#10b981',
    tagline: 'Courses for the software engineers actually use.',
    points: names(courses).slice(0, 4),
    Visual: LearnVisual,
  },
  resources: {
    icon: FileText,
    accent: '#f59e0b',
    tagline: 'Standards, codes and handbooks in one place.',
    points: names(standards, ['bnbc-structural', 'aci-318', 'asce-7', 'eurocode-2']),
    Visual: ResourcesVisual,
  },
  plugins: {
    icon: Puzzle,
    accent: '#f97316',
    tagline: 'Plugins that plug into the software you already use.',
    points: names(plugins).slice(0, 4),
    Visual: PluginVisual,
  },
  engineers: {
    icon: Users,
    accent: '#ec4899',
    tagline: 'Profiles of the engineers behind the work.',
    points: [...ENGINEERS.map((e) => `${e.name}, ${e.employer ?? e.title}`), 'More profiles coming soon'],
    Visual: EngineersVisual,
  },
  projects: {
    icon: Building,
    accent: '#06b6d4',
    tagline: 'Real projects and case studies, from design to delivery.',
    points: names(projects).slice(0, 4),
    Visual: ProjectsVisual,
  },
  'ev-software': {
    icon: LayoutGrid,
    accent: '#6366f1',
    tagline: 'Engineering tools built by EVLab, ready to open and use.',
    points: (Object.values(tools) as { name: string }[]).slice(0, 5).map((t) => t.name),
    Visual: SoftwareVisual,
  },
  work: {
    icon: Briefcase,
    accent: '#22d3ee',
    tagline: 'Work with EVLab.',
    points: ['This page is being built'],
    soon: true,
  },
  about: {
    icon: Info,
    accent: '#a78bfa',
    tagline: 'About Engineering Visual Lab.',
    points: ['This page is being built'],
    soon: true,
  },
}

export const hasPreview = (section: string) => section in PREVIEWS

/** Plays the scene animation on a loop, holding the finished state for a moment. */
function Looped({ Visual }: { Visual: FC<VisualProps> }) {
  const t = useMotionValue(0)
  useEffect(() => {
    const c = animate(t, [0, 0.9, 0.9], { duration: 7, times: [0, 0.75, 1], ease: 'linear', repeat: Infinity })
    return () => c.stop()
  }, [t])
  return <Visual t={t} />
}

export function NavPreviewPanel({ item, onOpen }: { item: NavSection; onOpen: () => void }) {
  const p = PREVIEWS[item.section]
  if (!p) return null
  const Icon = p.icon
  return (
    <div
      className="grid gap-6 rounded-3xl border border-white/10 bg-[#070b16] p-6 md:grid-cols-[1fr_1.15fr]"
      style={{ boxShadow: `0 50px 140px -40px ${p.accent}88, 0 0 0 1px ${p.accent}22 inset` }}
    >
      <div className="flex min-w-0 flex-col">
        <span
          className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border"
          style={{ borderColor: p.accent + '66', background: p.accent + '22', color: p.accent }}
        >
          <Icon size={22} />
        </span>
        <h3 className="mt-4 font-display text-2xl font-bold text-white">{item.label}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{p.tagline}</p>
        <ul className="mt-4 space-y-2">
          {p.points.map((pt, i) => (
            <motion.li
              key={pt}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.08 + i * 0.05 }}
              className="flex items-start gap-2 text-[13px] text-slate-200"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: p.accent }} />
              <span className="min-w-0 truncate">{pt}</span>
            </motion.li>
          ))}
        </ul>
        <Link
          to={item.path}
          onClick={onOpen}
          className="mt-auto inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 pt-2.5 text-sm font-semibold text-white transition-transform hover:scale-105"
          style={{ background: `linear-gradient(90deg, ${p.accent}, #6366f1)`, marginTop: 20 }}
        >
          Open {item.label} <ArrowRight size={15} />
        </Link>
      </div>

      <Link
        to={item.path}
        onClick={onOpen}
        className="group relative block overflow-hidden rounded-2xl border bg-slate-950/80"
        style={{ borderColor: p.accent + '55' }}
        aria-label={`Open ${item.label}`}
      >
        {p.Visual ? (
          <Looped Visual={p.Visual} />
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center">
            <div className="text-center">
              <Icon size={56} style={{ color: p.accent }} className="mx-auto opacity-80" />
              <div className="mt-3 text-sm font-semibold text-slate-300">Coming soon</div>
            </div>
          </div>
        )}
        <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-slate-200 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
          Click to open
        </span>
        <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-semibold tracking-widest text-slate-300 backdrop-blur">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> LIVE PREVIEW
        </span>
      </Link>
    </div>
  )
}
