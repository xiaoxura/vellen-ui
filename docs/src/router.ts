import { useSyncExternalStore } from 'react'

function getHashPath(): string {
  if (typeof window === 'undefined') return '/'
  const raw = window.location.hash.replace(/^#/, '')
  return raw.startsWith('/') ? raw : '/'
}

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

export function useRoutePath(): string {
  return useSyncExternalStore(subscribe, getHashPath, () => '/')
}

export function navigate(path: string): void {
  const normalized = path.startsWith('/') ? path : `/${path}`
  if (window.location.hash !== `#${normalized}`) {
    window.location.hash = normalized
  }
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
}

export function href(path: string): string {
  return `#${path.startsWith('/') ? path : `/${path}`}`
}
