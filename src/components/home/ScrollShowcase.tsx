import { useRef, useState } from 'react'
import type { FC } from 'react'
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
  useMotionValue,
  type MotionValue,
} from 'motion/react'
import { ArrowRight, Compass, Gamepad2, GraduationCap, Puzzle, FileText, Building, Users, LayoutGrid } from 'lucide-react'
import {
  RoadmapVisual,
  CityVisual,
  LearnVisual,
  PluginVisual,
  ResourcesVisual,
  ProjectsVisual,
  EngineersVisual,
  SoftwareVisual,
  type VisualProps,
} from './ScrollVisuals'

export interface ScrollShowcaseProps {
  onNavigate: (sectionId: string) => void
}

interface Scene {
  id: string
  nav: string
  title: string
  text: string
  cta: string
  icon: typeof Compass
  Visual: FC<VisualProps>
  accent: string // hex
}

const SCENES: Scene[] = [
  {
    id: 'roadmap',
    nav: 'Career Roadmap',
    title: 'Pick a discipline, see the whole path',
    text: 'From discipline to skills, courses, software and projects, all the way to your career, one step at a time.',
    cta: 'Open Roadmap',
    icon: Compass,
    Visual: RoadmapVisual,
    accent: '#a855f7',
  },
  {
    id: 'evcity',
    nav: 'EVCity',
    title: 'A city you build with engineering',
    text: 'Place water, roads, power and plants, and watch the city grow by real engineering rules.',
    cta: 'Explore EVCity',
    icon: Gamepad2,
    Visual: CityVisual,
    accent: '#3b82f6',
  },
  {
    id: 'learn',
    nav: 'Learn & Courses',
    title: 'Courses for the software engineers use',
    text: 'ETABS, EPANET, WaterCAD, PLAXIS and more. Learn the theory, then see how it behaves.',
    cta: 'Start Learning',
    icon: GraduationCap,
    Visual: LearnVisual,
    accent: '#10b981',
  },
  {
    id: 'plugins',
    nav: 'Plugin Hub',
    title: 'Plugins that do the repetitive work',
    text: 'AutoCAD Helper, Civil3D Booster, HEC-RAS Controller and more. Install a plugin and it plugs into the software you already use.',
    cta: 'Open Plugin Hub',
    icon: Puzzle,
    Visual: PluginVisual,
    accent: '#f97316',
  },
  {
    id: 'resources',
    nav: 'Resources',
    title: 'Standards and handbooks in one place',
    text: 'BNBC, ACI 318, ASCE 7, Eurocode and design handbooks, easy to find when you need them.',
    cta: 'Browse Resources',
    icon: FileText,
    Visual: ResourcesVisual,
    accent: '#f59e0b',
  },
  {
    id: 'projects',
    nav: 'Projects',
    title: 'Real projects, from design to delivery',
    text: 'Case studies like Padma Bridge and Dhaka Metro Viaduct, showing how the work is done.',
    cta: 'View Projects',
    icon: Building,
    Visual: ProjectsVisual,
    accent: '#06b6d4',
  },
  {
    id: 'engineers',
    nav: 'The Engineers',
    title: 'Meet the engineers behind the work',
    text: 'Profiles of engineers with their skills, experience and projects. More profiles are on the way.',
    cta: 'Meet the Engineers',
    icon: Users,
    Visual: EngineersVisual,
    accent: '#ec4899',
  },
  {
    id: 'ev-software',
    nav: 'EV Software',
    title: 'Engineering tools, built by EVLab',
    text: 'WTP and STP design, Mini CAD, BIM, GIS, BOQ and more, ready to open and use.',
    cta: 'Open EV Software',
    icon: LayoutGrid,
    Visual: SoftwareVisual,
    accent: '#6366f1',
  },
]

const N = SCENES.length

/** One scene: fades/slides in during its slice of the scroll, out before the next. */
function ScenePanel({
  scene,
  index,
  progress,
  onNavigate,
}: {
  scene: Scene
  index: number
  progress: MotionValue<number>
  onNavigate: (id: string) => void
}) {
  const start = index / N
  const end = (index + 1) / N
  const span = end - start
  const inA = start + span * 0.05
  const inB = start + span * 0.25
  const outA = end - span * 0.25
  const outB = end - span * 0.05
  const first = index === 0
  const last = index === N - 1

  const clamp = (v: number) => Math.min(1, Math.max(0, v))
  const opacity = useTransform(progress, (p) => {
    const fadeIn = first ? 1 : clamp((p - inA) / (inB - inA))
    const fadeOut = last ? 1 : 1 - clamp((p - outA) / (outB - outA))
    return Math.min(fadeIn, fadeOut)
  })
  const textY = useTransform(progress, (p) => {
    const enter = first ? 0 : 60 * (1 - clamp((p - start) / (inB - start)))
    const exit = last ? 0 : -60 * clamp((p - outA) / (end - outA))
    return enter + exit
  })
  const imgY = useTransform(progress, [start, end], [70, -70])
  const imgScale = useTransform(progress, [start, start + span / 2, end], [0.9, 1.04, 0.95])
  const imgRotate = useTransform(progress, [start, end], [-1, 1])
  const Icon = scene.icon
  const local = useTransform(progress, (p) => clamp((p - start) / span))

  return (
    <motion.div
      style={{ opacity }}
      className="absolute inset-0 grid items-center gap-8 px-6 md:grid-cols-2 md:gap-14 md:px-12"
    >
      <motion.div style={{ y: textY }} className="order-2 md:order-1">
        <span
          className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border"
          style={{ borderColor: scene.accent + '66', background: scene.accent + '22', color: scene.accent }}
        >
          <Icon size={22} />
        </span>
        <h3 className="font-display text-3xl font-bold leading-tight text-white md:text-5xl">{scene.title}</h3>
        <p className="mt-4 max-w-md text-base text-slate-300 md:text-lg">{scene.text}</p>
        <button
          type="button"
          onClick={() => onNavigate(scene.id)}
          className="mt-7 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-105"
          style={{ background: `linear-gradient(90deg, ${scene.accent}, #6366f1)` }}
        >
          {scene.cta} <ArrowRight size={16} />
        </button>
      </motion.div>

      <motion.div style={{ y: imgY, scale: imgScale, rotate: imgRotate }} className="order-1 md:order-2">
        <div
          className="relative overflow-hidden rounded-3xl border bg-slate-950/90"
          style={{ borderColor: scene.accent + '55', boxShadow: `0 30px 90px -30px ${scene.accent}` }}
        >
          <scene.Visual t={local} />
        </div>
      </motion.div>
    </motion.div>
  )
}

export const ScrollShowcase: FC<ScrollShowcaseProps> = ({ onNavigate }) => {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)
  const full = useMotionValue(1)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const barScale = useTransform(scrollYProgress, [0, 1], [0, 1])

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setActive(Math.min(N - 1, Math.max(0, Math.floor(v * N))))
  })

  // Reduced motion: plain stacked cards, no scroll choreography.
  if (reduce) {
    return (
      <section className="mx-auto max-w-6xl space-y-16 px-6 py-20">
        {SCENES.map((s) => (
          <div key={s.id} className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <h3 className="font-display text-3xl font-bold text-white">{s.title}</h3>
              <p className="mt-3 text-slate-300">{s.text}</p>
              <button
                type="button"
                onClick={() => onNavigate(s.id)}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
              >
                {s.cta} <ArrowRight size={16} />
              </button>
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-950/90"><s.Visual t={full} /></div>
          </div>
        ))}
      </section>
    )
  }

  const scene = SCENES[active]

  return (
    <section ref={ref} style={{ height: `${N * 90}vh` }} className="relative">
      <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-hidden">
        {/* soft background glow that follows the active scene colour */}
        <motion.div
          aria-hidden
          animate={{ background: `radial-gradient(60% 60% at 70% 50%, ${scene.accent}33, transparent 70%)` }}
          transition={{ duration: 0.6 }}
          className="pointer-events-none absolute inset-0"
        />

        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-6 right-4 select-none font-display text-[26vw] font-black leading-none text-white/[0.035]"
        >
          {String(active + 1).padStart(2, '0')}
        </div>

        {/* top: heading + step label */}
        <div className="absolute inset-x-0 top-5 z-10 flex items-center justify-between px-6 md:px-12">
          <p className="font-mono text-xs tracking-[0.25em] text-slate-400">
            WHAT'S INSIDE EVLAB
          </p>
          <p className="font-mono text-xs text-slate-400">
            {String(active + 1).padStart(2, '0')} / {String(N).padStart(2, '0')} · {scene.nav}
          </p>
        </div>

        {/* scenes */}
        <div className="absolute inset-0 pt-10">
          {SCENES.map((s, i) => (
            <ScenePanel key={s.id} scene={s} index={i} progress={scrollYProgress} onNavigate={onNavigate} />
          ))}
        </div>

        {/* bottom progress rail */}
        <div className="absolute inset-x-6 bottom-5 z-10 md:inset-x-12">
          <div className="h-0.5 w-full overflow-hidden rounded-full bg-slate-800">
            <motion.div
              style={{ scaleX: barScale, transformOrigin: '0% 50%', background: scene.accent }}
              className="h-full w-full"
            />
          </div>
          <div className="mt-2 hidden justify-between text-[11px] text-slate-500 md:flex">
            {SCENES.map((s, i) => (
              <span key={s.id} className={i === active ? 'font-semibold text-white' : ''}>
                {s.nav}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
