import type React from 'react'

export type SecretInputStyle = React.CSSProperties & {
  WebkitTextSecurity?: 'none' | 'disc' | 'circle' | 'square'
}

export const NO_AUTOFILL_INPUT_PROPS = {
  autoComplete: 'off',
  autoCorrect: 'off',
  autoCapitalize: 'off',
  spellCheck: false,
  'data-1p-ignore': 'true',
  'data-lpignore': 'true',
  'data-bwignore': 'true',
  'data-form-type': 'other',
} as const

export interface CssSupportsLike {
  supports?: (property: string, value: string) => boolean
}

export function supportsWebkitTextSecurity(
  cssApi: CssSupportsLike | undefined = typeof CSS !== 'undefined' ? CSS : undefined,
): boolean {
  if (!cssApi || typeof cssApi.supports !== 'function') {
    return false
  }
  try {
    return cssApi.supports('-webkit-text-security', 'disc')
  } catch {
    return false
  }
}

export interface ResolveSecretInputAttrsOptions {
  visible: boolean
  supportsTextSecurity: boolean
  autoComplete?: string
  style?: React.CSSProperties
}

export interface ResolvedSecretInputAttrs {
  type: 'text' | 'password'
  autoComplete: string
  isCssMasked: boolean
  style: SecretInputStyle | undefined
}

export function resolveSecretInputAttrs({
  visible,
  supportsTextSecurity,
  autoComplete,
  style,
}: ResolveSecretInputAttrsOptions): ResolvedSecretInputAttrs {
  if (visible) {
    return {
      type: 'text',
      autoComplete: autoComplete ?? 'off',
      isCssMasked: false,
      style: style ? { ...style } : undefined,
    }
  }

  if (supportsTextSecurity) {
    return {
      type: 'text',
      autoComplete: autoComplete ?? 'off',
      isCssMasked: true,
      style: {
        ...style,
        WebkitTextSecurity: 'disc',
      },
    }
  }

  return {
    type: 'password',
    autoComplete: autoComplete ?? 'new-password',
    isCssMasked: false,
    style: style ? { ...style } : undefined,
  }
}
