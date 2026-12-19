import { useEffect } from 'react'
import { ExternalLink } from 'lucide-react'

interface ExternalSitePageProps {
  name: string
  url: string | null
}

/** Old in-site address of a feature that now lives on its own website: forwards there. */
export function ExternalSitePage({ name, url }: ExternalSitePageProps) {
  useEffect(() => {
    if (url) window.location.replace(url)
  }, [url])

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">{name}</h1>
      {url ? (
        <>
          <p className="mt-3 text-sm text-[var(--text-secondary)]">{name} now has its own website. Opening it…</p>
          <a
            href={url}
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-blue)] hover:underline"
          >
            Go to {name} <ExternalLink size={14} />
          </a>
        </>
      ) : (
        <p className="mt-3 text-sm text-[var(--text-secondary)]">{name} is coming soon.</p>
      )}
    </div>
  )
}
