import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react'
import { Boxes, Menu, Moon, Search, Sun, X } from 'lucide-react'
import { Link } from '@/components/shared/Link'
import { CommandPalette } from '@/components/layout/CommandPalette'
import { NAV_SECTIONS } from '@/components/layout/navConfig'
import { NavPreviewPanel, hasPreview } from '@/components/layout/NavPreview'
import { useRouter } from '@/context/RouterContext'
import { useTheme } from '@/context/ThemeContext'
import { isActivePath } from '@/utils/router'

export function Navbar() {
  const { path } = useRouter()
  const { theme, toggleTheme } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const { scrollYProgress } = useScroll()
  const bar = useSpring(scrollYProgress, { stiffness: 140, damping: 24, mass: 0.3 })

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen(true)
      }
      if (e.key === 'Escape') setHovered(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const open = (section: string) => {
    window.clearTimeout(timer.current)
    // quick switch when a panel is already open, small delay otherwise
    timer.current = window.setTimeout(() => setHovered(section), hovered ? 0 : 90)
  }
  const close = () => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setHovered(null), 140)
  }

  const activeSection = NAV_SECTIONS.find((n) => isActivePath(path, n.path))?.section ?? null
  const pillOn = hovered ?? activeSection
  const shown = NAV_SECTIONS.find((n) => n.section === hovered && hasPreview(n.section))

  return (
    <header
      onMouseLeave={close}
      onMouseEnter={() => window.clearTimeout(timer.current)}
      className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#060a14]/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="group flex shrink-0 items-center gap-2.5">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue to-roadmap-purple text-white shadow-[0_0_24px_-4px_rgba(139,92,246,.8)] transition-transform group-hover:rotate-6 group-hover:scale-105">
            <Boxes size={18} />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-[17px] font-bold text-white">EVLab</span>
            <span className="block text-[10px] font-medium tracking-wide text-slate-400">Engineering Visual Lab</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main">
          {NAV_SECTIONS.map((item) => {
            const active = item.section === activeSection
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setHovered(null)}
                onMouseEnter={() => (hasPreview(item.section) ? open(item.section) : (window.clearTimeout(timer.current), setHovered(null)))}
                onFocus={() => hasPreview(item.section) && open(item.section)}
                className={`relative whitespace-nowrap rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition-colors ${
                  pillOn === item.section ? 'text-white' : 'text-slate-300'
                }`}
              >
                {pillOn === item.section && (
                  <motion.span
                    layoutId="nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 -z-0 rounded-lg bg-white/10 ring-1 ring-white/10"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
                {active && (
                  <span className="absolute inset-x-3 -bottom-[7px] z-10 h-0.5 rounded-full bg-gradient-to-r from-brand-blue to-cyan-glow" />
                )}
              </Link>
            )
          })}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label="Search"
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300 transition-colors hover:border-white/20 hover:bg-white/10"
          >
            <Search size={15} />
            <span className="hidden whitespace-nowrap 2xl:inline">Search…</span>
            <kbd className="hidden rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-400 2xl:inline">⌘K</kbd>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition-colors hover:bg-white/10"
          >
            {theme === 'dark' ? <Sun size={16} className="text-amber-300" /> : <Moon size={16} />}
          </button>

          <Link
            to="/work"
            className="relative hidden items-center overflow-hidden rounded-xl bg-gradient-to-r from-brand-blue to-roadmap-purple px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-[0_8px_30px_-8px_rgba(124,58,237,.9)] transition-transform hover:scale-[1.04] sm:flex"
          >
            <span className="relative z-10">Get Started</span>
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 hover:translate-x-full" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 xl:hidden"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* scroll progress line */}
      <motion.div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-brand-blue via-roadmap-purple to-cyan-glow"
        style={{ scaleX: bar }}
      />

      {/* hover preview */}
      <AnimatePresence>
        {shown && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-x-0 top-full hidden justify-center px-6 pt-2 xl:flex"
          >
            <div className="w-full max-w-[1040px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={shown.section}
                  initial={{ opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                >
                  <NavPreviewPanel item={shown} onOpen={() => setHovered(null)} />
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile nav */}
      {mobileOpen && (
        <nav className="border-t border-white/10 bg-[#060a14] px-4 py-3 xl:hidden">
          <div className="flex flex-col gap-1">
            {NAV_SECTIONS.map((item) => {
              const active = isActivePath(path, item.path)
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active ? 'bg-white/10 text-white' : 'text-slate-300'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
            <Link
              to="/work"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center justify-center rounded-xl bg-gradient-to-r from-brand-blue to-roadmap-purple px-5 py-2.5 text-sm font-semibold text-white"
            >
              Get Started
            </Link>
          </div>
        </nav>
      )}

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </header>
  )
}
