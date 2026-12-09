import { useRef, useState } from 'react'
import type { FC } from 'react'
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
  type MotionValue,
} from 'motion/react'
import { ArrowRight, Compass, Gamepad2, GraduationCap, Puzzle, FileText, Building } from 'lucide-react'
import {
  modCareerRoadmap,
  modAcademyCap,
  modPluginCubes,
  modResourceBooks,
  modProjectBridge,
} from '@/assets/images'
import evcityLogo from '@/assets/evcity/evcity-logo.png'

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
  image: string
  contain?: boolean
  accent: string // hex
}

const SCENES: Scene[] = [
  {
    id: 'roadmap',
    nav: 'Career Roadmap',
    title: 'Plan your engineering career',
    text: 'Pick a discipline and see the path: skills, courses, software and roles, step by step.',
    cta: 'Open Roadmap',
    icon: Compass,
    image: modCareerRoadmap,
    accent: '#a855f7',
  },
  {
    id: 'evcity',
    nav: 'EVCity',
    title: 'A game that is an engineering simulation',
    text: 'Build and run a city. Water, roads, power and plants work by real engineering rules.',
    cta: 'Explore EVCity',
    icon: Gamepad2,
    image: evcityLogo,
    contain: true,
    accent: '#3b82f6',
  },
  {
    id: 'learn',
    nav: 'Learn & Courses',
    title: 'Learn with interactive labs',
    text: 'Mechanics, fluids, strength of materials, maths, physics and chemistry as hands-on virtual labs.',
    cta: 'Start Learning',
    icon: GraduationCap,
    image: modAcademyCap,
    accent: '#10b981',
  },
  {
    id: 'plugins',
    nav: 'Plugin Hub',
    title: 'Plugins for the tools you use',
    text: 'SketchUp, AutoCAD, Civil 3D and Revit tools with live previews and one-click downloads.',
    cta: 'Open Plugin Hub',
    icon: Puzzle,
    image: modPluginCubes,
    accent: '#f97316',
  },
  {
    id: 'resources',
    nav: 'Resources',
    title: 'Standards, codes and references',
    text: 'A library of engineering standards and guides, organised by discipline.',
    cta: 'Browse Resources',
    icon: FileText,
    image: modResourceBooks,
    accent: '#f59e0b',
  },
  {
    id: 'projects',
    nav: 'Projects',
    title: 'Real projects and case studies',
    text: 'See how engineering work is designed, analysed and delivered.',
    cta: 'View Projects',
    icon: Building,
    image: modProjectBridge,
    accent: '#06b6d4',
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
  const imgRotate = useTransform(progress, [start, end], [-2, 2])
  const Icon = scene.icon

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
          className="relative overflow-hidden rounded-3xl border bg-slate-950"
          style={{ borderColor: scene.accent + '55', boxShadow: `0 30px 90px -30px ${scene.accent}` }}
        >
          <img
            src={scene.image}
            alt={scene.title}
            loading="lazy"
            className={`aspect-[4/3] w-full ${scene.contain ? 'object-contain p-10' : 'object-cover'}`}
          />
        </div>
      </motion.div>
    </motion.div>
  )
}

export const ScrollShowcase: FC<ScrollShowcaseProps> = ({ onNavigate }) => {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)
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
            <img src={s.image} alt={s.title} loading="lazy" className="rounded-2xl" />
          </div>
        ))}
      </section>
    )
  }

  const scene = SCENES[active]

  return (
    <section ref={ref} style={{ height: `${N * 100}vh` }} className="relative">
      <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-hidden">
        {/* soft background glow that follows the active scene colour */}
        <motion.div
          aria-hidden
          animate={{ background: `radial-gradient(60% 60% at 70% 50%, ${scene.accent}33, transparent 70%)` }}
          transition={{ duration: 0.6 }}
          className="pointer-events-none absolute inset-0"
        />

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
