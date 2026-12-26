import { useEffect, useSyncExternalStore } from 'react'

/**
 * Legacy multi-component composite routes automatically redirect to their
 * primary split component page so old bookmarks and external links never break.
 */
export const LEGACY_ROUTE_REDIRECTS: Readonly<Record<string, string>> = {
  '/docs': '/docs/getting-started',
  '/docs/selection': '/docs/checkbox',
  '/docs/number-pin': '/docs/number-input',
  '/docs/file-drop-tag': '/docs/file-drop',
  '/docs/structure': '/docs/breadcrumb',
  '/docs/display': '/docs/card',
  '/docs/data': '/docs/table',
  '/docs/overlays': '/docs/dialog',
  '/docs/popover-context': '/docs/popover',
  '/docs/feedback': '/docs/alert',
}

export function resolveRoutePath(rawPath: string): string {
  const clean = rawPath.trim()
  const normalized = clean.startsWith('/') ? clean : '/'
  return LEGACY_ROUTE_REDIRECTS[normalized] ?? normalized
}

function getRawHashPath(): string {
  if (typeof window === 'undefined') return '/'
  const raw = window.location.hash.replace(/^#/, '')
  return raw.startsWith('/') ? raw : '/'
}

function getHashPath(): string {
  return resolveRoutePath(getRawHashPath())
}

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

export function useRoutePath(): string {
  const resolved = useSyncExternalStore(subscribe, getHashPath, () => '/')

  useEffect(() => {
    if (typeof window === 'undefined') return
    const raw = getRawHashPath()
    const target = LEGACY_ROUTE_REDIRECTS[raw]
    if (target && window.location.hash !== `#${target}`) {
      window.history.replaceState(null, '', `#${target}`)
    }
  }, [resolved])

  return resolved
}

export function navigate(path: string): void {
  const normalized = resolveRoutePath(path.startsWith('/') ? path : `/${path}`)
  if (window.location.hash !== `#${normalized}`) {
    window.location.hash = normalized
  }
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
}

export function href(path: string): string {
  const normalized = resolveRoutePath(path.startsWith('/') ? path : `/${path}`)
  return `#${normalized}`
}
