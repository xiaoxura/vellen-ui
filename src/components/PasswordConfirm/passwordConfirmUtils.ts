export type PasswordConfirmStatus = 'idle' | 'too-short' | 'mismatch' | 'match'

export interface PasswordConfirmState {
  status: PasswordConfirmStatus
  password: string
  confirm: string
  /** 0-based column index of the first mismatching character, or null */
  mismatchIndex: number | null
  /** All 0-based column indices where password and confirm differ */
  mismatchIndices: number[]
  /** True only when passwords match and meet minLength */
  valid: boolean
}

export function splitChars(str: string): string[] {
  return Array.from(str)
}

/**
 * Computes character-by-character comparison state between `password` and `confirm`.
 *
 * When `confirmRevealedMismatch` is false (the user is still actively typing a shorter
 * confirm prefix), mismatches are held back until either `confirm.length >= password.length`
 * or the user blurs the confirm field — matching natural typing rhythm without noisy
 * mid-word warnings.
 */
export function computePasswordConfirmState(
  password: string,
  confirm: string,
  minLength: number,
  revealPartialMismatch: boolean,
): PasswordConfirmState {
  const pwChars = splitChars(password)
  const cfChars = splitChars(confirm)
  const maxLen = Math.max(pwChars.length, cfChars.length)

  const mismatchIndices: number[] = []
  for (let i = 0; i < maxLen; i += 1) {
    if (pwChars[i] !== cfChars[i]) {
      mismatchIndices.push(i)
    }
  }

  if (pwChars.length === 0 && cfChars.length === 0) {
    return {
      status: 'idle',
      password,
      confirm,
      mismatchIndex: null,
      mismatchIndices: [],
      valid: false,
    }
  }

  if (pwChars.length > 0 && pwChars.length < minLength && cfChars.length === 0) {
    return {
      status: 'too-short',
      password,
      confirm,
      mismatchIndex: null,
      mismatchIndices: [],
      valid: false,
    }
  }

  if (cfChars.length === 0) {
    return {
      status: pwChars.length < minLength ? 'too-short' : 'idle',
      password,
      confirm,
      mismatchIndex: null,
      mismatchIndices: [],
      valid: false,
    }
  }

  if (mismatchIndices.length === 0) {
    if (pwChars.length >= minLength) {
      return {
        status: 'match',
        password,
        confirm,
        mismatchIndex: null,
        mismatchIndices: [],
        valid: true,
      }
    }
    return {
      status: 'too-short',
      password,
      confirm,
      mismatchIndex: null,
      mismatchIndices: [],
      valid: false,
    }
  }

  const reachedFullLength = cfChars.length >= pwChars.length && pwChars.length > 0
  const shouldShowMismatch = reachedFullLength || revealPartialMismatch

  if (!shouldShowMismatch) {
    return {
      status: pwChars.length < minLength ? 'too-short' : 'idle',
      password,
      confirm,
      mismatchIndex: null,
      mismatchIndices,
      valid: false,
    }
  }

  return {
    status: 'mismatch',
    password,
    confirm,
    mismatchIndex: mismatchIndices[0] ?? null,
    mismatchIndices,
    valid: false,
  }
}

export function formatDefaultPasswordStatus(
  state: PasswordConfirmState,
  minLength: number,
  idleHint: string,
): string {
  if (state.status === 'too-short') {
    return `至少需要 ${minLength} 位字符`
  }
  if (state.status === 'match') {
    return '密码一致'
  }
  if (state.status === 'mismatch' && state.mismatchIndex !== null) {
    const pwLen = splitChars(state.password).length
    const cfLen = splitChars(state.confirm).length
    const pos = state.mismatchIndex + 1
    if (state.mismatchIndex >= cfLen && pwLen > cfLen) {
      return `第 ${pos} 位起缺少字符`
    }
    if (state.mismatchIndex >= pwLen && cfLen > pwLen) {
      return `第 ${pos} 位多出字符`
    }
    if (state.mismatchIndices.length > 1) {
      return `第 ${pos} 位字符不一致（共 ${state.mismatchIndices.length} 处）`
    }
    return `第 ${pos} 位字符不一致`
  }
  return idleHint
}
