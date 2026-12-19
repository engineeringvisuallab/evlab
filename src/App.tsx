import { Suspense, lazy } from 'react'
import { ThemeProvider } from '@/context/ThemeContext'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { RouterProvider, useRouter } from '@/context/RouterContext'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { HomePage } from '@/pages/HomePage'
import { RoadmapPage } from '@/pages/RoadmapPage'
import { EVCityPage } from '@/pages/EVCityPage'
import { PluginsPage } from '@/pages/PluginsPage'
import { EngineersPage } from '@/pages/EngineersPage'
import { LearnPage } from '@/pages/LearnPage'
import { PlaceholderPage } from '@/pages/PlaceholderPage'
import { isActivePath } from '@/utils/router'
import { openTool } from '@/data/softwareSite'
import type { WorkspaceTab } from '@/components/layout/CoreSidebar'

// EVLab Plugin Hub — the full plugin catalogue (SketchUp / AutoCAD / Civil 3D /
// Revit tools, group packages, live previews, one-click downloads). Lazy-loaded
// because it ships a large plugin dataset + interactive visualisers.
const PluginHubApp = lazy(() => import('@/plugin-hub/PluginHubApp'))

// The Engineers — individual engineer profile pages, ported in the same
// standalone way as the Plugin Hub above. /engineers itself (the directory
// grid) is a regular EVLab page with the site's own Navbar/Footer; each
// profile at /engineers/<slug> is a full-screen standalone portfolio with
// its own nav/theme.
const AyatullahPortfolioApp = lazy(
  () => import('@/engineers/ayatullah-imani/AyatullahPortfolioApp')
)

// Learn > Engineering Foundations — standalone interactive subject labs,
// loaded lazily like the Plugin Hub above.
const MechanicsLab = lazy(() => import('@/learn/mechanics/MechanicsLab'))
const FluidMechanicsLab = lazy(() => import('@/learn/fluid/FluidMechanicsLab'))
const StrengthLab = lazy(() => import('@/learn/strength/StrengthLab'))
const MathematicsLab = lazy(() => import('@/learn/mathematics/MathematicsLab'))
const PhysicsLab = lazy(() => import('@/learn/physics/PhysicsLab'))
const ChemistryLab = lazy(() => import('@/learn/chemistry/ChemistryLab'))

const LAB_LOADING_LABEL: Record<string, string> = {
  mechanics: 'Loading Engineering Mechanics Lab…',
  'fluid-mechanics': 'Loading Fluid Mechanics Virtual Lab…',
  'strength-of-materials': 'Loading Strength of Materials Virtual Lab…',
  mathematics: 'Loading Mathematics Visual Lab…',
  physics: 'Loading Physics Virtual Laboratory…',
  chemistry: 'Loading Chemistry Virtual Laboratory…',
}

// EV Software — additive entry point into the existing tool ecosystem via
// EV Software Core. Does not replace /software; existing tool routes below
// are untouched.
const EVSoftwareLandingPage = lazy(() =>
  import('@/pages/EVSoftwareLandingPage').then((m) => ({ default: m.EVSoftwareLandingPage }))
)
const EVSoftwareWorkspacePage = lazy(() =>
  import('@/pages/EVSoftwareWorkspacePage').then((m) => ({ default: m.EVSoftwareWorkspacePage }))
)
const EVSoftwareHubPage = lazy(() =>
  import('@/pages/EVSoftwareHubPage').then((m) => ({ default: m.EVSoftwareHubPage }))
)
const EVSoftwareToolsPage = lazy(() =>
  import('@/pages/EVSoftwareToolsPage').then((m) => ({ default: m.EVSoftwareToolsPage }))
)

const ROUTE_META: { path: string; title: string; stageNote: string }[] = [
  { path: '/resources', title: 'Resource Library', stageNote: 'CAD blocks, templates, and standards library are built in Stage 07.' },
  { path: '/projects', title: 'Projects & Case Studies', stageNote: 'The project showcase is built in Stage 09.' },
  { path: '/work', title: 'Work With EVLab', stageNote: 'The consultancy intake page is built in Stage 09.' },
  { path: '/about', title: 'About EVLab', stageNote: 'The mission & vision page is built in Stage 09.' },
]

function AppShell() {
  const { path, navigate } = useRouter()

  if (path === '/') {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <Navbar />
        <main className="flex-1">
          <HomePage />
        </main>
        <Footer />
      </div>
    )
  }

  if (isActivePath(path, '/career-roadmap')) {
    const roadmapFieldId = path
      .slice('/career-roadmap'.length)
      .split('/')
      .filter(Boolean)[0]
    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <Navbar />
        <main className="flex-1">
          <RoadmapPage
            initialFieldId={roadmapFieldId ?? null}
            onNavigateHome={() => navigate('/')}
          />
        </main>
        <Footer />
      </div>
    )
  }

  // EVCity — an image + the idea. The game itself is hosted separately and
  // opens from the image.
  if (isActivePath(path, '/evcity')) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <Navbar />
        <main className="flex-1">
          <EVCityPage />
        </main>
        <Footer />
      </div>
    )
  }

  const LAB_ROUTES = [
    'mechanics',
    'fluid-mechanics',
    'strength-of-materials',
    'mathematics',
    'physics',
    'chemistry',
  ] as const
  const labKey = LAB_ROUTES.find((key) => path === `/learn/lab/${key}`)

  if (labKey) {
    return (
      <Suspense
        fallback={
          <div className="w-full h-screen flex items-center justify-center bg-slate-950 text-slate-400 font-mono text-sm">
            {LAB_LOADING_LABEL[labKey]}
          </div>
        }
      >
        {labKey === 'mechanics' ? (
          <MechanicsLab />
        ) : labKey === 'fluid-mechanics' ? (
          <FluidMechanicsLab />
        ) : labKey === 'strength-of-materials' ? (
          <StrengthLab />
        ) : labKey === 'mathematics' ? (
          <MathematicsLab />
        ) : labKey === 'physics' ? (
          <PhysicsLab />
        ) : (
          <ChemistryLab />
        )}
      </Suspense>
    )
  }

  if (isActivePath(path, '/ev-software')) {
    const isAbout = path === '/ev-software/about'
    const isWorkspace = path === '/ev-software/workspace' || path.startsWith('/ev-software/workspace/')
    const workspaceTabParam = path.startsWith('/ev-software/workspace/')
      ? path.slice('/ev-software/workspace/'.length).split('/').filter(Boolean)[0]
      : undefined
    const VALID_WORKSPACE_TABS: WorkspaceTab[] = [
      'dashboard', 'projects', 'registry', 'transfers', 'datasets',
      'validation', 'audit', 'storage', 'drive', 'sdk', 'proving_bench',
      'tests', 'settings',
    ]
    const initialWorkspaceTab = VALID_WORKSPACE_TABS.find((t) => t === workspaceTabParam)

    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <Navbar />
        <main className="flex-1">
          <Suspense
            fallback={
              <div className="w-full h-96 flex items-center justify-center text-[var(--text-muted)] font-mono text-sm">
                Loading EV Software…
              </div>
            }
          >
            {isWorkspace ? (
              <EVSoftwareWorkspacePage
                onOpenTool={(route) => openTool(route)}
                initialTab={initialWorkspaceTab}
                onReturnToUniverse={() => navigate('/ev-software/tools')}
              />
            ) : isAbout ? (
              <EVSoftwareLandingPage onEnterWorkspace={() => navigate('/ev-software/workspace')} />
            ) : path === '/ev-software/tools' ? (
              <EVSoftwareToolsPage />
            ) : (
              <EVSoftwareHubPage />
            )}
          </Suspense>
        </main>
        <Footer />
      </div>
    )
  }

  if (isActivePath(path, '/learn') || isActivePath(path, '/resources')) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <Navbar />
        <main className="flex-1">
          <LearnPage
            onNavigateToRoadmap={(fieldId) =>
              navigate(fieldId ? `/career-roadmap/${fieldId}` : '/career-roadmap')
            }
          />
        </main>
        <Footer />
      </div>
    )
  }

  // The Engineers — standalone profile pages (full-screen, own nav/theme,
  // no EVLab Navbar/Footer). Checked before the generic /engineers match so
  // it doesn't get swallowed by the directory page below.
  if (path === '/engineers/ayatullah-imani') {
    return (
      <Suspense
        fallback={
          <div className="w-full h-screen flex items-center justify-center bg-slate-950 text-slate-400 font-mono text-sm">
            Loading Engineer Profile…
          </div>
        }
      >
        <AyatullahPortfolioApp />
      </Suspense>
    )
  }

  if (isActivePath(path, '/engineers')) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <Navbar />
        <main className="flex-1">
          <EngineersPage />
        </main>
        <Footer />
      </div>
    )
  }

  if (isActivePath(path, '/plugins')) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <Navbar />
        <main className="flex-1">
          {path === '/plugins/packs' ? (
            <PluginsPage />
          ) : (
            <Suspense
              fallback={
                <div className="w-full h-96 flex items-center justify-center text-[var(--text-muted)] font-mono text-sm">
                  Loading EVLab Plugin Hub…
                </div>
              }
            >
              <PluginHubApp />
            </Suspense>
          )}
        </main>
        <Footer />
      </div>
    )
  }

  const match = ROUTE_META.find((r) => isActivePath(path, r.path)) ?? {
    title: '404 — Page Not Found',
    stageNote: 'This route does not exist yet.',
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <Navbar />
      <main className="flex-1">
        <PlaceholderPage title={match.title} stageNote={match.stageNote} />
      </main>
      <Footer />
    </div>
  )
}

function App() {
  return (
    <ThemeProvider>
      <RouterProvider>
        <ErrorBoundary>
          <AppShell />
        </ErrorBoundary>
      </RouterProvider>
    </ThemeProvider>
  )
}

export default App
