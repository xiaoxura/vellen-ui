import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { flushSync } from 'react-dom'
import {
  inferThemeColorMode,
  type VellenColorMode,
  type VellenDensity,
  type VellenMotion,
  type VellenThemeId,
} from './themes'

interface ViewTransitionHandle {
  ready: Promise<void>
  finished: Promise<void>
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionHandle
}

export interface VellenContextValue {
  theme: VellenThemeId
  colorMode: VellenColorMode
  density: VellenDensity
  motion: VellenMotion
  setTheme: (theme: VellenThemeId) => void
  setColorMode: (mode: VellenColorMode | 'auto') => void
  toggleColorMode: () => void
  setDensity: (density: VellenDensity) => void
  setMotion: (motion: VellenMotion) => void
}

export interface VellenProviderProps {
  children: React.ReactNode
  defaultTheme?: VellenThemeId
  defaultDarkTheme?: VellenThemeId
  defaultColorMode?: VellenColorMode | 'auto'
  defaultDensity?: VellenDensity
  defaultMotion?: VellenMotion
  /** Enable View Transition circular reveal when switching theme / day-night. Default: true. */
  themeTransition?: boolean
  storageKey?: string
}

interface StoredPrefs {
  theme?: VellenThemeId
  colorMode?: VellenColorMode | 'auto'
  density?: VellenDensity
  motion?: VellenMotion
}

const VellenContext = createContext<VellenContextValue | null>(null)

function readStoredPrefs(storageKey?: string): StoredPrefs {
  if (!storageKey || typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as StoredPrefs
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeStoredPrefs(storageKey: string | undefined, prefs: StoredPrefs): void {
  if (!storageKey || typeof window === 'undefined') return
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(prefs))
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function VellenProvider({
  children,
  defaultTheme = 'qingxing',
  defaultDarkTheme = 'wuye',
  defaultColorMode = 'auto',
  defaultDensity = 'comfortable',
  defaultMotion = 'auto',
  themeTransition = true,
  storageKey,
}: VellenProviderProps) {
  const initial = useMemo(() => readStoredPrefs(storageKey), [storageKey])

  const [theme, setThemeState] = useState<VellenThemeId>(initial.theme ?? defaultTheme)
  const [colorModeSetting, setColorModeState] = useState<VellenColorMode | 'auto'>(
    initial.colorMode ?? defaultColorMode,
  )
  const [density, setDensityState] = useState<VellenDensity>(initial.density ?? defaultDensity)
  const [motion, setMotionState] = useState<VellenMotion>(initial.motion ?? defaultMotion)

  const resolvedColorMode: VellenColorMode =
    colorModeSetting === 'auto' ? inferThemeColorMode(theme) : colorModeSetting

  const lastLightThemeRef = useRef<VellenThemeId>(
    inferThemeColorMode(theme) === 'light' ? theme : defaultTheme,
  )
  const lastDarkThemeRef = useRef<VellenThemeId>(
    inferThemeColorMode(theme) === 'dark' ? theme : defaultDarkTheme,
  )
  const lastPointerRef = useRef<{ x: number; y: number; ts: number } | null>(null)
  const transitionSeqRef = useRef(0)

  useEffect(() => {
    if (inferThemeColorMode(theme) === 'light') lastLightThemeRef.current = theme
    else lastDarkThemeRef.current = theme
  }, [theme])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const onPointerDown = (e: PointerEvent) => {
      lastPointerRef.current = { x: e.clientX, y: e.clientY, ts: Date.now() }
    }
    window.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true })
    return () => window.removeEventListener('pointerdown', onPointerDown, { capture: true })
  }, [])

  const runThemeTransition = useCallback(
    (commit: () => void) => {
      if (!themeTransition || motion === 'reduced' || typeof document === 'undefined' || typeof window === 'undefined') {
        commit()
        return
      }
      const reduced =
        motion !== 'full' &&
        (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
      const doc = document as DocumentWithViewTransition
      if (reduced || typeof doc.startViewTransition !== 'function') {
        commit()
        return
      }

      const recent = lastPointerRef.current
      const usePointer = recent !== null && Date.now() - recent.ts <= 500
      const originX = usePointer ? recent.x : window.innerWidth / 2
      const originY = usePointer ? recent.y : 0
      const endRadius = Math.hypot(
        Math.max(originX, window.innerWidth - originX),
        Math.max(originY, window.innerHeight - originY),
      )

      const root = document.documentElement
      const seq = ++transitionSeqRef.current
      root.dataset.vlThemeTransition = 'circle'

      try {
        const transition = doc.startViewTransition(() => {
          flushSync(commit)
        })
        void transition.ready
          .then(() => {
            root.animate(
              {
                clipPath: [
                  `circle(0px at ${originX}px ${originY}px)`,
                  `circle(${endRadius}px at ${originX}px ${originY}px)`,
                ],
              },
              {
                duration: 480,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              },
            )
          })
          .catch(() => {})
        void transition.finished
          .catch(() => {})
          .finally(() => {
            if (transitionSeqRef.current === seq) {
              delete root.dataset.vlThemeTransition
            }
          })
      } catch {
        if (transitionSeqRef.current === seq) {
          delete root.dataset.vlThemeTransition
        }
        commit()
      }
    },
    [themeTransition, motion],
  )

  const setTheme = useCallback(
    (next: VellenThemeId) => {
      if (next === theme) return
      runThemeTransition(() => {
        setThemeState(next)
        setColorModeState('auto')
      })
    },
    [theme, runThemeTransition],
  )

  const setColorMode = useCallback(
    (next: VellenColorMode | 'auto') => {
      runThemeTransition(() => {
        setColorModeState(next)
      })
    },
    [runThemeTransition],
  )

  const toggleColorMode = useCallback(() => {
    const nextTheme =
      resolvedColorMode === 'dark' ? lastLightThemeRef.current : lastDarkThemeRef.current
    runThemeTransition(() => {
      setThemeState(nextTheme)
      setColorModeState('auto')
    })
  }, [resolvedColorMode, runThemeTransition])

  const setDensity = useCallback((next: VellenDensity) => {
    setDensityState(next)
  }, [])

  const setMotion = useCallback((next: VellenMotion) => {
    setMotionState(next)
  }, [])

  // useLayoutEffect ensures documentElement attributes update synchronously inside flushSync for View Transition snapshots
  const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect
  useIsoLayoutEffect(() => {
    if (typeof document === 'undefined') return
    const root = document.documentElement
    root.setAttribute('data-vl-theme', theme)
    root.setAttribute('data-vl-color-mode', resolvedColorMode)
    root.setAttribute('data-vl-density', density)
    root.setAttribute('data-vl-motion', motion)
    root.style.colorScheme = resolvedColorMode
  }, [theme, resolvedColorMode, density, motion])

  useEffect(() => {
    writeStoredPrefs(storageKey, {
      theme,
      colorMode: colorModeSetting,
      density,
      motion,
    })
  }, [storageKey, theme, colorModeSetting, density, motion])

  const value = useMemo<VellenContextValue>(
    () => ({
      theme,
      colorMode: resolvedColorMode,
      density,
      motion,
      setTheme,
      setColorMode,
      toggleColorMode,
      setDensity,
      setMotion,
    }),
    [
      theme,
      resolvedColorMode,
      density,
      motion,
      setTheme,
      setColorMode,
      toggleColorMode,
      setDensity,
      setMotion,
    ],
  )

  return <VellenContext.Provider value={value}>{children}</VellenContext.Provider>
}

export function useVellen(): VellenContextValue {
  const ctx = useContext(VellenContext)
  if (!ctx) {
    throw new Error('useVellen() must be used inside a <VellenProvider>.')
  }
  return ctx
}
