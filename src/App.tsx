import { Suspense, lazy } from 'react'
import { ThemeProvider } from '@/context/ThemeContext'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { RouterProvider, useRouter } from '@/context/RouterContext'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { HomePage } from '@/pages/HomePage'
import { RoadmapPage } from '@/pages/RoadmapPage'
import { EVCityPage } from '@/pages/EVCityPage'
import { ExternalSitePage } from '@/pages/ExternalSitePage'
import { EngineersPage } from '@/pages/EngineersPage'
import { LearnPage } from '@/pages/LearnPage'
import { PlaceholderPage } from '@/pages/PlaceholderPage'
import { isActivePath } from '@/utils/router'
import { pluginsUrl, softwarePageUrl } from '@/data/softwareSite'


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

  // The tool list lives on the software website (old links to it forward there).
  if (path === '/ev-software/tools') {
    window.location.replace(softwarePageUrl('') ?? '/')
    return null
  }

  if (isActivePath(path, '/ev-software')) {
    // The EV Software Workspace and its intro page now live on the software website.
    const movedTo = path.startsWith('/ev-software/workspace')
      ? softwarePageUrl(path.replace('/ev-software/', ''))
      : path === '/ev-software/about'
        ? softwarePageUrl('about')
        : undefined
    const isMoved = path.startsWith('/ev-software/workspace') || path === '/ev-software/about'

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
            {isMoved ? (
              <ExternalSitePage name="EV Software Workspace" url={movedTo ?? null} />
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

  // Resources now live on the software website.
  if (isActivePath(path, '/resources')) {
    window.location.replace(softwarePageUrl('resources') ?? '/')
    return null
  }

  if (isActivePath(path, '/learn')) {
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

  // The Plugin Hub now lives on its own website; the old /plugins address forwards there.
  if (isActivePath(path, '/plugins')) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <Navbar />
        <main className="flex-1">
          <ExternalSitePage name="Plugins" url={pluginsUrl()} />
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
