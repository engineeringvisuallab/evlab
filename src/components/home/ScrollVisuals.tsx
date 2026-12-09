import { useLayoutEffect, useRef, useState } from 'react'
import type { FC, ReactNode } from 'react'
import { motion, useTransform, type MotionValue } from 'motion/react'
import { ENGINEERS } from '@/data/engineers'
import toolsJson from '@/data/evlab-tools.json'

export type VisualProps = { t: MotionValue<number> }

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const ease = (x: number) => 1 - Math.pow(1 - x, 3)

/** 0..1 value that moves while scene progress t goes from a to b. */
function useSeg(t: MotionValue<number>, a: number, b: number, eased = true) {
  return useTransform(t, (v) => {
    const x = clamp01((v - a) / (b - a))
    return eased ? ease(x) : x
  })
}

/** Fixed 600x450 drawing board that scales to the width of its frame. */
export function Stage({ children, accent = '#6366f1' }: { children: ReactNode; accent?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [s, setS] = useState(1)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => setS(el.clientWidth / 600)
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={ref} className="relative w-full overflow-hidden" style={{ aspectRatio: '4 / 3' }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 600,
          height: 450,
          transformOrigin: '0 0',
          transform: `scale(${s})`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(55% 50% at 72% 28%, ${accent}38, transparent 70%), radial-gradient(45% 45% at 15% 85%, #6366f122, transparent 70%)`,
          }}
        />
        <motion.div
          style={{ position: 'absolute', inset: 0 }}
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        >
          {children}
        </motion.div>
      </div>
    </div>
  )
}

const chip =
  'absolute rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide backdrop-blur'

/* ------------------------------------------------------------------ */
/* 1. Career Roadmap: a path draws itself and lights up each step      */
/* ------------------------------------------------------------------ */
const ROAD =
  'M60,360 C130,360 140,300 200,300 S300,340 340,330 S430,300 450,230 S380,170 330,150 S440,110 480,70'
const ROAD_NODES: [number, number, string][] = [
  [60, 360, 'Discipline'],
  [200, 300, 'Skills'],
  [340, 330, 'Courses'],
  [450, 230, 'Software'],
  [330, 150, 'Projects'],
  [480, 70, 'Career'],
]

function RoadNode({ t, i, x, y, label }: { t: MotionValue<number>; i: number; x: number; y: number; label: string }) {
  const a = 0.08 + 0.64 * (i / 5)
  const s = useSeg(t, a - 0.04, a + 0.05)
  return (
    <g>
      <motion.circle cx={x} cy={y} r={22} fill="#a855f7" style={{ opacity: useTransform(s, (v) => v * 0.25), scale: s }} />
      <motion.circle cx={x} cy={y} r={11} fill="#0b1020" stroke="#c084fc" strokeWidth={3} style={{ opacity: s, scale: s }} />
      <motion.text x={x} y={y + 38} textAnchor="middle" fontSize={15} fontWeight={600} fill="#e2e8f0" style={{ opacity: s }}>
        {label}
      </motion.text>
    </g>
  )
}

export const RoadmapVisual: FC<VisualProps> = ({ t }) => {
  const draw = useSeg(t, 0.08, 0.72, false)
  return (
    <Stage accent="#a855f7">
      <div style={{ position: 'absolute', inset: 0, perspective: 900 }}>
        <div style={{ width: '100%', height: '100%', transform: 'rotateX(36deg) rotateZ(-4deg) scale(.92)', transformOrigin: '50% 60%' }}>
          <svg viewBox="0 0 600 450" width="100%" height="100%">
            <defs>
              <pattern id="rm-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M30 0H0V30" fill="none" stroke="#6366f1" strokeOpacity="0.18" />
              </pattern>
              <linearGradient id="rm-line" x1="0" x2="1">
                <stop offset="0" stopColor="#a855f7" />
                <stop offset="1" stopColor="#22d3ee" />
              </linearGradient>
            </defs>
            <rect x="10" y="10" width="580" height="430" rx="18" fill="url(#rm-grid)" />
            <path d={ROAD} fill="none" stroke="#334155" strokeWidth="6" strokeDasharray="4 10" strokeLinecap="round" />
            <motion.path d={ROAD} fill="none" stroke="url(#rm-line)" strokeWidth="7" strokeLinecap="round" style={{ pathLength: draw }} />
            {ROAD_NODES.map(([x, y, label], i) => (
              <RoadNode key={label} t={t} i={i} x={x} y={y} label={label} />
            ))}
          </svg>
        </div>
      </div>
    </Stage>
  )
}

/* ------------------------------------------------------------------ */
/* 2. EVCity: an isometric city grows block by block                   */
/* ------------------------------------------------------------------ */
const TILE = 64
const BASE = 46
const BLOCKS: { x: number; y: number; h: number; c: string }[] = [
  { x: 0, y: 0, h: 40, c: '#38bdf8' },
  { x: 1, y: 0, h: 70, c: '#22d3ee' },
  { x: 3, y: 0, h: 110, c: '#f59e0b' },
  { x: 4, y: 0, h: 55, c: '#34d399' },
  { x: 0, y: 1, h: 90, c: '#818cf8' },
  { x: 1, y: 1, h: 45, c: '#34d399' },
  { x: 3, y: 1, h: 60, c: '#94a3b8' },
  { x: 4, y: 1, h: 100, c: '#94a3b8' },
  { x: 0, y: 3, h: 55, c: '#38bdf8' },
  { x: 1, y: 3, h: 85, c: '#22d3ee' },
  { x: 3, y: 3, h: 130, c: '#f59e0b' },
  { x: 4, y: 3, h: 65, c: '#34d399' },
  { x: 0, y: 4, h: 70, c: '#818cf8' },
  { x: 1, y: 4, h: 40, c: '#34d399' },
  { x: 3, y: 4, h: 75, c: '#94a3b8' },
  { x: 4, y: 4, h: 50, c: '#818cf8' },
]

function Block({ t, i, x, y, h, c }: { t: MotionValue<number> } & (typeof BLOCKS)[number] & { i: number }) {
  const a = 0.08 + (i / BLOCKS.length) * 0.5
  const k = useSeg(t, a, a + 0.16)
  const transform = useTransform(k, (v) => `scale3d(1,1,${Math.max(0.01, v)})`)
  const face = (extra: object, filter: string) => ({
    position: 'absolute' as const,
    background: c,
    filter,
    ...extra,
  })
  return (
    <motion.div
      style={{
        position: 'absolute',
        left: x * TILE + (TILE - BASE) / 2,
        top: y * TILE + (TILE - BASE) / 2,
        width: BASE,
        height: BASE,
        transformStyle: 'preserve-3d',
        transform,
      }}
    >
      <div style={face({ left: 0, top: 0, width: BASE, height: BASE, transform: `translateZ(${h}px)` }, 'brightness(1.3)')} />
      <div style={face({ left: 0, top: BASE, width: BASE, height: h, transformOrigin: 'top', transform: 'rotateX(90deg)' }, 'brightness(0.8)')} />
      <div style={face({ left: BASE, top: 0, width: h, height: BASE, transformOrigin: 'left', transform: 'rotateY(-90deg)' }, 'brightness(0.55)')} />
    </motion.div>
  )
}

export const CityVisual: FC<VisualProps> = ({ t }) => {
  const water = useSeg(t, 0.1, 0.3)
  const road = useSeg(t, 0.3, 0.5)
  const power = useSeg(t, 0.5, 0.7)
  return (
    <Stage accent="#3b82f6">
      <div style={{ position: 'absolute', inset: 0, perspective: 1400 }}>
        <div
          style={{
            position: 'absolute',
            left: 140,
            top: 70,
            width: TILE * 5,
            height: TILE * 5,
            transformStyle: 'preserve-3d',
            transform: 'rotateX(58deg) rotateZ(-40deg)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: -14,
              borderRadius: 14,
              background:
                'repeating-linear-gradient(0deg,rgba(99,102,241,.18) 0 1px,transparent 1px 32px),repeating-linear-gradient(90deg,rgba(99,102,241,.18) 0 1px,transparent 1px 32px),#0b1226',
              border: '1px solid rgba(99,102,241,.5)',
            }}
          />
          <div style={{ position: 'absolute', left: 0, right: 0, top: TILE * 2, height: TILE, background: '#1e293b', borderTop: '2px dashed #475569', borderBottom: '2px dashed #475569' }} />
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: TILE * 2, width: TILE, background: '#1e293b', borderLeft: '2px dashed #475569', borderRight: '2px dashed #475569' }} />
          {BLOCKS.map((b, i) => (
            <Block key={i} t={t} i={i} {...b} />
          ))}
        </div>
      </div>
      <motion.span className={`${chip} border-sky-400/60 bg-sky-500/20 text-sky-200`} style={{ left: 40, top: 120, opacity: water }}>
        Water
      </motion.span>
      <motion.span className={`${chip} border-slate-300/50 bg-slate-500/20 text-slate-200`} style={{ left: 40, top: 200, opacity: road }}>
        Roads
      </motion.span>
      <motion.span className={`${chip} border-amber-400/60 bg-amber-500/20 text-amber-200`} style={{ right: 90, top: 120, opacity: power }}>
        Power
      </motion.span>
    </Stage>
  )
}

/* ------------------------------------------------------------------ */
/* 3. Learn: a beam bends as the load slider moves                     */
/* ------------------------------------------------------------------ */
const beamPath = (d: number) => {
  const pts: string[] = []
  for (let i = 0; i <= 24; i++) {
    const x = 80 + (440 * i) / 24
    const y = 250 + d * Math.sin((Math.PI * i) / 24)
    pts.push(`${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`)
  }
  return pts.join(' ')
}

export const LearnVisual: FC<VisualProps> = ({ t }) => {
  const s = useSeg(t, 0.15, 0.7)
  const d = useTransform(s, (v) => v * 48)
  const dpath = useTransform(d, beamPath)
  const thumbX = useTransform(s, (v) => 120 + 360 * v)
  const load = useTransform(s, (v) => `${(10 + 40 * v).toFixed(0)} kN`)
  const defl = useTransform(s, (v) => `${(v * 18.4).toFixed(1)} mm`)
  const names = ['ETABS', 'EPANET', 'WaterCAD', 'PLAXIS']
  return (
    <Stage accent="#10b981">
      <svg viewBox="0 0 600 450" width="600" height="450" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <pattern id="ln-grid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M30 0H0V30" fill="none" stroke="#10b981" strokeOpacity="0.14" />
          </pattern>
        </defs>
        <rect x="10" y="60" width="580" height="380" rx="18" fill="url(#ln-grid)" />
        <line x1="80" y1="250" x2="520" y2="250" stroke="#475569" strokeDasharray="6 8" />
        <polygon points="80,262 66,290 94,290" fill="#10b981" />
        <polygon points="520,262 506,290 534,290" fill="#10b981" />
        <motion.path d={dpath} fill="none" stroke="#34d399" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
        <motion.g style={{ y: d }}>
          <line x1="300" y1="130" x2="300" y2="228" stroke="#fbbf24" strokeWidth="5" />
          <polygon points="300,238 288,214 312,214" fill="#fbbf24" />
          <text x="318" y="150" fill="#fde68a" fontSize="16" fontWeight="600">P</text>
        </motion.g>
        <line x1="120" y1="385" x2="480" y2="385" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
        <motion.circle cy={385} r={11} fill="#10b981" stroke="#ecfdf5" strokeWidth="3" style={{ cx: thumbX }} />
        <text x="120" y="415" fill="#94a3b8" fontSize="14">Drag the load</text>
      </svg>
      <div className="absolute right-6 top-20 rounded-xl border border-emerald-400/40 bg-slate-900/80 px-4 py-3 text-xs text-slate-300">
        <div>Load: <motion.span className="font-mono font-bold text-white">{load}</motion.span></div>
        <div>Deflection: <motion.span className="font-mono font-bold text-emerald-300">{defl}</motion.span></div>
        <div className="mt-1 font-mono text-[11px] text-slate-400">δ = PL³ / 48EI</div>
      </div>
      <div className="absolute left-6 top-4 flex gap-2">
        {names.map((n, i) => (
          <Chip key={n} t={t} i={i} label={n} />
        ))}
      </div>
    </Stage>
  )
}

function Chip({ t, i, label }: { t: MotionValue<number>; i: number; label: string }) {
  const o = useSeg(t, 0.05 + i * 0.07, 0.15 + i * 0.07)
  return (
    <motion.span className="rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-200" style={{ opacity: o }}>
      {label}
    </motion.span>
  )
}

/* ------------------------------------------------------------------ */
/* 4. Plugin Hub: plugins fly into a CAD window and automate drawing   */
/* ------------------------------------------------------------------ */
const PLUGINS = [
  { name: 'AutoCAD Helper', c: '#f97316', d: 'M40,150 H190 V70 H40 Z M40,110 H190 M115,70 V150' },
  { name: 'Civil3D Booster', c: '#fb923c', d: 'M20,185 C80,170 120,195 210,175' },
  { name: 'HEC-RAS Controller', c: '#38bdf8', d: 'M20,40 C70,20 90,60 140,45 S190,20 215,45' },
  { name: 'QGIS Tools', c: '#34d399', d: 'M150,95 L175,85 L200,100 L190,125 L160,120 Z' },
]

function PluginTile({ t, i, name, c }: { t: MotionValue<number>; i: number; name: string; c: string }) {
  const a = 0.1 + i * 0.14
  const s = useSeg(t, a, a + 0.16)
  const x = useTransform(s, [0, 1], [220 + i * 30, 0])
  const y = useTransform(s, [0, 1], [-150, 0])
  const z = useTransform(s, [0, 1], [160, 0])
  const rotate = useTransform(s, [0, 1], [24, 0])
  const tick = useSeg(t, a + 0.14, a + 0.2)
  return (
    <motion.div
      className="absolute flex items-center justify-center rounded-lg px-1 text-center text-[9px] font-bold leading-tight text-white"
      style={{
        left: 14 + i * 104,
        top: 44,
        width: 90,
        height: 34,
        background: `linear-gradient(135deg, ${c}, #6366f1)`,
        boxShadow: `0 8px 24px -6px ${c}`,
        opacity: useTransform(s, (v) => Math.min(1, v * 3)),
        x,
        y,
        z,
        rotate,
      }}
    >
      {name}
      <motion.span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400 text-[10px] text-slate-950" style={{ opacity: tick, scale: tick }}>
        ✓
      </motion.span>
    </motion.div>
  )
}

function PluginLine({ t, i, d, c }: { t: MotionValue<number>; i: number; d: string; c: string }) {
  const a = 0.1 + i * 0.14 + 0.14
  const p = useSeg(t, a, a + 0.16, false)
  return <motion.path d={d} fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ pathLength: p }} />
}

export const PluginVisual: FC<VisualProps> = ({ t }) => {
  const count = useTransform(t, (v) => `${Math.min(4, Math.max(0, Math.floor((v - 0.22) / 0.14) + 1))} / 4 plugins connected`)
  return (
    <Stage accent="#f97316">
      <div style={{ position: 'absolute', inset: 0, perspective: 1200 }}>
        <div
          style={{
            position: 'absolute',
            left: 70,
            top: 70,
            width: 440,
            height: 310,
            transformStyle: 'preserve-3d',
            transform: 'rotateX(12deg) rotateY(-16deg)',
            borderRadius: 14,
            background: '#0b1226',
            border: '1px solid rgba(249,115,22,.5)',
            boxShadow: '0 40px 80px -30px rgba(249,115,22,.55)',
          }}
        >
          <div className="flex items-center gap-1.5 px-3 py-2 text-[10px] text-slate-400">
            <span className="h-2 w-2 rounded-full bg-rose-400" />
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="ml-2">AutoCAD · EVLab plugins</span>
          </div>
          {PLUGINS.map((_, i) => (
            <div key={i} className="absolute rounded-lg border border-dashed border-slate-600" style={{ left: 14 + i * 104, top: 44, width: 90, height: 34 }} />
          ))}
          <svg viewBox="0 0 230 200" className="absolute" style={{ left: 100, top: 92, width: 230, height: 200 }}>
            {PLUGINS.map((p, i) => (
              <PluginLine key={p.name} t={t} i={i} d={p.d} c={p.c} />
            ))}
          </svg>
          {PLUGINS.map((p, i) => (
            <PluginTile key={p.name} t={t} i={i} name={p.name} c={p.c} />
          ))}
          <motion.div className="absolute bottom-2 left-3 font-mono text-[10px] text-orange-300">{count}</motion.div>
        </div>
      </div>
    </Stage>
  )
}

/* ------------------------------------------------------------------ */
/* 5. Resources: standards fan out like a deck, search picks one       */
/* ------------------------------------------------------------------ */
const DOCS = [
  ['BNBC', 'Bangladesh National Building Code', '#f59e0b'],
  ['ACI 318', 'Structural Concrete', '#fb923c'],
  ['ASCE 7', 'Minimum Design Loads', '#fbbf24'],
  ['Eurocode 2', 'Concrete Design', '#f97316'],
  ['AISC 360', 'Steel Buildings', '#facc15'],
]

function DocCard({ t, i, code, title, c }: { t: MotionValue<number>; i: number; code: string; title: string; c: string }) {
  const f = useSeg(t, 0.1, 0.5)
  const lift = useSeg(t, 0.72, 0.86)
  const o = i - 2
  const x = useTransform(f, (v) => o * 100 * v)
  const rotate = useTransform(f, (v) => o * 7 * v)
  const baseY = useTransform(f, (v) => Math.abs(o) * 12 * v)
  const y = useTransform([baseY, lift], ([b, l]: number[]) => (i === 2 ? b - 40 * l : b))
  const scale = useTransform(lift, (l) => (i === 2 ? 1 + 0.1 * l : 1))
  const rotateY = useTransform(f, (v) => -o * 5 * v)
  return (
    <motion.div
      className="absolute rounded-xl border p-3"
      style={{
        left: 235,
        top: 130,
        width: 130,
        height: 180,
        x,
        y,
        rotate,
        rotateY,
        scale,
        zIndex: i === 2 ? 5 : 5 - Math.abs(o),
        background: 'linear-gradient(160deg,#1e293b,#0f172a)',
        borderColor: c + '88',
        boxShadow: `0 20px 40px -20px ${c}`,
      }}
    >
      <div className="text-sm font-bold" style={{ color: c }}>{code}</div>
      <div className="mt-1 text-[10px] leading-tight text-slate-300">{title}</div>
      <div className="mt-4 space-y-1.5">
        {[90, 100, 70, 95, 60].map((w, k) => (
          <div key={k} className="h-1 rounded bg-slate-700" style={{ width: `${w}%` }} />
        ))}
      </div>
    </motion.div>
  )
}

export const ResourcesVisual: FC<VisualProps> = ({ t }) => {
  const typed = useTransform(t, (v) => 'seismic load'.slice(0, Math.floor(clamp01((v - 0.55) / 0.17) * 12)))
  return (
    <Stage accent="#f59e0b">
      <div className="absolute left-1/2 top-6 flex w-[300px] -translate-x-1/2 items-center gap-2 rounded-full border border-amber-400/40 bg-slate-900/80 px-4 py-2 text-xs text-slate-300">
        <span>🔍</span>
        <motion.span className="font-mono">{typed}</motion.span>
      </div>
      <div style={{ position: 'absolute', inset: 0, perspective: 1000 }}>
        <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: 'rotateX(10deg)' }}>
          {DOCS.map(([code, title, c], i) => (
            <DocCard key={code} t={t} i={i} code={code} title={title} c={c} />
          ))}
        </div>
      </div>
    </Stage>
  )
}

/* ------------------------------------------------------------------ */
/* 6. Projects: a truss bridge is built, then design/analyse/deliver   */
/* ------------------------------------------------------------------ */
type Seg = [number, number, number, number, number]
const SPANS: [number, number][] = [[90, 300], [300, 510]]
const MEMBERS: Seg[] = (() => {
  const m: Seg[] = []
  let n = 0
  for (const [x0, x1] of SPANS) {
    const panels = 5
    const dx = (x1 - x0) / panels
    for (let k = 0; k <= panels; k++) {
      const x = x0 + k * dx
      m.push([x, 250, x, 190, n++])
      if (k < panels) m.push([x, k % 2 ? 190 : 250, x + dx, k % 2 ? 250 : 190, n++])
    }
    m.push([x0, 190, x1, 190, n++])
  }
  return m
})()

function Member({ t, seg }: { t: MotionValue<number>; seg: Seg }) {
  const a = 0.2 + (seg[4] / MEMBERS.length) * 0.4
  const p = useSeg(t, a, a + 0.1, false)
  return <motion.line x1={seg[0]} y1={seg[1]} x2={seg[2]} y2={seg[3]} stroke="#22d3ee" strokeWidth="3" strokeLinecap="round" style={{ pathLength: p }} />
}

function Stage3({ t, i, label }: { t: MotionValue<number>; i: number; label: string }) {
  const on = useTransform(t, (v) => (v >= 0.1 + i * 0.3 ? 1 : 0.3))
  return (
    <motion.div className="flex items-center gap-2 text-xs font-semibold text-cyan-100" style={{ opacity: on }}>
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-500/30 text-[10px]">{i + 1}</span>
      {label}
    </motion.div>
  )
}

export const ProjectsVisual: FC<VisualProps> = ({ t }) => {
  const piers = useSeg(t, 0.08, 0.28)
  const deck = useSeg(t, 0.16, 0.5, false)
  const pierH = useTransform(piers, (v) => 110 * v)
  const pierY = useTransform(piers, (v) => 360 - 110 * v)
  return (
    <Stage accent="#06b6d4">
      <svg viewBox="0 0 600 450" width="600" height="450" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <pattern id="pj-grid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M30 0H0V30" fill="none" stroke="#22d3ee" strokeOpacity="0.16" />
          </pattern>
        </defs>
        <rect x="10" y="40" width="580" height="330" rx="18" fill="url(#pj-grid)" />
        <rect x="10" y="330" width="580" height="40" fill="#0e7490" fillOpacity="0.25" />
        {[90, 300, 510].map((x) => (
          <motion.rect key={x} x={x - 12} width={24} rx={3} fill="#475569" y={pierY} height={pierH} />
        ))}
        <motion.line x1="70" y1="250" x2="530" y2="250" stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round" style={{ pathLength: deck }} />
        {MEMBERS.map((m) => (
          <Member key={m[4]} t={t} seg={m} />
        ))}
      </svg>
      <div className="absolute inset-x-8 bottom-5 flex justify-between rounded-xl border border-cyan-400/30 bg-slate-900/70 px-4 py-2">
        <Stage3 t={t} i={0} label="Design" />
        <Stage3 t={t} i={1} label="Analyse" />
        <Stage3 t={t} i={2} label="Deliver" />
      </div>
    </Stage>
  )
}

/* ------------------------------------------------------------------ */
/* 7. The Engineers: profile cards rise up from the directory          */
/* ------------------------------------------------------------------ */
function SkillChip({ t, i, label }: { t: MotionValue<number>; i: number; label: string }) {
  const o = useSeg(t, 0.35 + i * 0.07, 0.45 + i * 0.07)
  const y = useTransform(o, [0, 1], [10, 0])
  return (
    <motion.span className="rounded-full border border-pink-400/40 bg-pink-500/15 px-2 py-0.5 text-[10px] font-semibold text-pink-100" style={{ opacity: o, y }}>
      {label}
    </motion.span>
  )
}

function GhostCard({ t, side }: { t: MotionValue<number>; side: -1 | 1 }) {
  const s = useSeg(t, 0.2, 0.5)
  const x = useTransform(s, (v) => side * 150 * v)
  const rotate = useTransform(s, (v) => side * 9 * v)
  return (
    <motion.div
      className="absolute rounded-2xl border border-dashed border-slate-600 bg-slate-900/70 p-4"
      style={{ left: 170, top: 100, width: 260, height: 270, x, rotate, opacity: useTransform(s, (v) => v * 0.9) }}
    >
      <div className="h-14 w-14 rounded-full bg-slate-800" />
      <div className="mt-4 h-3 w-32 rounded bg-slate-800" />
      <div className="mt-2 h-2 w-40 rounded bg-slate-800" />
      <div className="mt-6 text-[11px] font-semibold text-slate-500">Profile coming soon</div>
    </motion.div>
  )
}

export const EngineersVisual: FC<VisualProps> = ({ t }) => {
  const e = ENGINEERS[0]
  const rise = useSeg(t, 0.06, 0.3)
  const y = useTransform(rise, [0, 1], [90, 0])
  const rotateY = useTransform(rise, [0, 1], [40, -6])
  return (
    <Stage accent="#ec4899">
      <div style={{ position: 'absolute', inset: 0, perspective: 1100 }}>
        <GhostCard t={t} side={-1} />
        <GhostCard t={t} side={1} />
        <motion.div
          className="absolute rounded-2xl border border-pink-400/50 bg-gradient-to-b from-slate-800 to-slate-950 p-4"
          style={{
            left: 170,
            top: 90,
            width: 260,
            height: 290,
            y,
            rotateY,
            opacity: rise,
            zIndex: 5,
            boxShadow: '0 30px 70px -25px rgba(236,72,153,.7)',
          }}
        >
          <div className="flex items-center gap-3">
            {e.avatar ? (
              <img src={e.avatar} alt={e.name} className="h-16 w-16 rounded-full border-2 border-pink-400/70 object-cover" />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-pink-500/30 text-xl font-bold text-white">{e.name[0]}</div>
            )}
            <div className="min-w-0">
              <div className="text-sm font-bold leading-tight text-white">{e.name}</div>
              <div className="mt-0.5 text-[10px] text-pink-200/80">{e.employer}</div>
            </div>
          </div>
          <div className="mt-3 text-[11px] leading-snug text-slate-300">{e.title}</div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {e.skills.map((k, i) => (
              <SkillChip key={k} t={t} i={i} label={k} />
            ))}
          </div>
        </motion.div>
      </div>
    </Stage>
  )
}

/* ------------------------------------------------------------------ */
/* 8. EV Software: an app launcher fills with EVLab tools              */
/* ------------------------------------------------------------------ */
type Tool = { shortName: string; accent: string; status: string }
const TOOLS = Object.values(toolsJson as unknown as Record<string, Tool>).slice(0, 8)
const TOOL_COLORS: Record<string, string> = {
  cyan: '#22d3ee',
  emerald: '#34d399',
  warning: '#f59e0b',
  blue: '#60a5fa',
  purple: '#c084fc',
}

function ToolTile({ t, i, tool }: { t: MotionValue<number>; i: number; tool: Tool }) {
  const a = 0.08 + i * 0.07
  const s = useSeg(t, a, a + 0.14)
  const c = TOOL_COLORS[tool.accent] ?? '#818cf8'
  const z = useTransform(s, [0, 1], [120, 0])
  return (
    <motion.div
      className="flex flex-col items-center justify-center rounded-2xl border text-center"
      style={{
        width: 88,
        height: 88,
        opacity: s,
        scale: s,
        z,
        background: `linear-gradient(145deg, ${c}33, #0f172a)`,
        borderColor: c + '88',
        boxShadow: `0 12px 30px -12px ${c}`,
      }}
    >
      <div className="text-xl font-black" style={{ color: c }}>
        {tool.shortName.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()}
      </div>
      <div className="mt-1 px-1 text-[9px] font-semibold leading-tight text-slate-200">{tool.shortName}</div>
    </motion.div>
  )
}

export const SoftwareVisual: FC<VisualProps> = ({ t }) => (
  <Stage accent="#6366f1">
    <div style={{ position: 'absolute', inset: 0, perspective: 1200 }}>
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 70,
          width: 440,
          height: 310,
          transformStyle: 'preserve-3d',
          transform: 'rotateX(14deg) rotateY(14deg)',
          borderRadius: 14,
          background: '#0b1226',
          border: '1px solid rgba(129,140,248,.5)',
          boxShadow: '0 40px 80px -30px rgba(99,102,241,.6)',
        }}
      >
        <div className="flex items-center gap-1.5 px-3 py-2 text-[10px] text-slate-400">
          <span className="h-2 w-2 rounded-full bg-rose-400" />
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="ml-2">EVLab Software</span>
        </div>
        <div className="grid grid-cols-4 gap-3 px-5 pt-3" style={{ transformStyle: 'preserve-3d' }}>
          {TOOLS.map((tool, i) => (
            <ToolTile key={tool.shortName} t={t} i={i} tool={tool} />
          ))}
        </div>
      </div>
    </div>
  </Stage>
)
