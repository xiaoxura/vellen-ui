import React, { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { cx } from '../../core/cx'
import { CheckIcon, EyeIcon, EyeOffIcon } from '../../core/icons'
import {
  computePasswordConfirmState,
  formatDefaultPasswordStatus,
  splitChars,
  type PasswordConfirmState,
  type PasswordConfirmStatus,
} from './passwordConfirmUtils'

export type { PasswordConfirmState, PasswordConfirmStatus }

const CELL_WIDTH_PX = 18

export interface PasswordConfirmProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** 受控主密码值 */
  value?: string
  /** 非受控初始主密码 */
  defaultValue?: string
  /** 受控确认密码值 */
  confirmValue?: string
  /** 非受控初始确认密码 */
  defaultConfirmValue?: string
  /** 任一输入框内容变化时触发，同时回传逐位比对状态 */
  onValueChange?: (password: string, confirm: string, state: PasswordConfirmState) => void
  /** 通过校验所需的最小字符长度 */
  minLength?: number
  /** 上方密码槽标签 */
  passwordLabel?: string
  /** 下方确认密码槽标签 */
  confirmLabel?: string
  /** 上方密码输入框占位提示 */
  passwordPlaceholder?: string
  /** 下方确认密码输入框占位提示 */
  confirmPlaceholder?: string
  /** 等待确认时的底部提示文案 */
  idleHint?: string
  /** 差异态右侧一键同步明文对比按钮文案 */
  compareLabel?: string
  /** 同步对比展开后的收起按钮文案 */
  hideCompareLabel?: string
  /** 匹配成功瞬间是否自动收起明文并播放圆点绿波 */
  autoHideOnMatch?: boolean
  /** 是否显示底部逐位提示与对比按钮栏 */
  showStatus?: boolean
  /** 主密码输入框表单 name */
  name?: string
  /** 确认密码输入框表单 name */
  confirmName?: string
  /** 禁用输入与显隐切换 */
  disabled?: boolean
  /** 自定义底部状态文案渲染函数 */
  formatStatus?: (state: PasswordConfirmState, minLength: number) => React.ReactNode
}

interface CaretRange {
  start: number
  end: number
}

export const PasswordConfirm = React.forwardRef<HTMLDivElement, PasswordConfirmProps>(
  (
    {
      value: controlledPassword,
      defaultValue = '',
      confirmValue: controlledConfirm,
      defaultConfirmValue = '',
      onValueChange,
      minLength = 8,
      passwordLabel = '密码',
      confirmLabel = '确认密码',
      passwordPlaceholder,
      confirmPlaceholder,
      idleHint = '再输入一次以确认一致',
      compareLabel = '对比',
      hideCompareLabel = '隐藏',
      autoHideOnMatch = true,
      showStatus = true,
      name,
      confirmName,
      disabled = false,
      formatStatus,
      className,
      ...props
    },
    ref,
  ) => {
    const baseId = useId()
    const pwId = `${baseId}-pw`
    const cfId = `${baseId}-cf`
    const statusId = `${baseId}-status`

    const [uncontrolledPassword, setUncontrolledPassword] = useState(defaultValue)
    const [uncontrolledConfirm, setUncontrolledConfirm] = useState(defaultConfirmValue)
    const isPwControlled = controlledPassword !== undefined
    const isCfControlled = controlledConfirm !== undefined
    const password = isPwControlled ? controlledPassword : uncontrolledPassword
    const confirm = isCfControlled ? controlledConfirm : uncontrolledConfirm

    const [pwVisible, setPwVisible] = useState(false)
    const [cfVisible, setCfVisible] = useState(false)
    const [focusedSlot, setFocusedSlot] = useState<'password' | 'confirm' | null>(null)
    const [pwCaret, setPwCaret] = useState<CaretRange>({ start: 0, end: 0 })
    const [cfCaret, setCfCaret] = useState<CaretRange>({ start: 0, end: 0 })
    const [revealPartialMismatch, setRevealPartialMismatch] = useState(
      () => defaultValue.length > 0 && defaultConfirmValue.length > 0,
    )
    const [scrollPx, setScrollPx] = useState(0)

    const pwInputRef = useRef<HTMLInputElement>(null)
    const cfInputRef = useRef<HTMLInputElement>(null)
    const pwTrackRef = useRef<HTMLDivElement>(null)
    const cfTrackRef = useRef<HTMLDivElement>(null)
    const prevStatusRef = useRef<PasswordConfirmStatus>('idle')

    const state = useMemo(
      () => computePasswordConfirmState(password, confirm, minLength, revealPartialMismatch),
      [password, confirm, minLength, revealPartialMismatch],
    )

    const pwChars = useMemo(() => splitChars(password), [password])
    const cfChars = useMemo(() => splitChars(confirm), [confirm])
    const isComparing = pwVisible && cfVisible

    // Auto-hide revealed plaintext on transition into 'match'
    useEffect(() => {
      if (state.status === 'match' && prevStatusRef.current !== 'match') {
        if (autoHideOnMatch) {
          setPwVisible(false)
          setCfVisible(false)
        }
      }
      prevStatusRef.current = state.status
    }, [state.status, autoHideOnMatch])

    // Keep caret or highlighted mismatch column visible inside the track window
    useLayoutEffect(() => {
      const trackEl = pwTrackRef.current ?? cfTrackRef.current
      const visibleWidth = trackEl?.clientWidth ?? 0
      if (visibleWidth <= 0) return

      let focusCol = 0
      if (focusedSlot === 'password') {
        focusCol = pwCaret.end
      } else if (focusedSlot === 'confirm') {
        focusCol = cfCaret.end
      } else if (state.mismatchIndex !== null) {
        focusCol = state.mismatchIndex + 1
      } else {
        focusCol = Math.max(pwChars.length, cfChars.length)
      }

      const maxCols = Math.max(pwChars.length, cfChars.length, state.mismatchIndex !== null ? state.mismatchIndex + 1 : 0)
      const contentWidth = maxCols * CELL_WIDTH_PX + 16
      const maxScroll = Math.max(0, contentWidth - visibleWidth)

      setScrollPx((prev) => {
        const clampedPrev = Math.min(prev, maxScroll)
        const targetX = focusCol * CELL_WIDTH_PX
        const margin = CELL_WIDTH_PX * 1.5
        if (targetX - clampedPrev > visibleWidth - margin) {
          return Math.min(maxScroll, Math.max(0, targetX - visibleWidth + margin))
        }
        if (targetX - clampedPrev < CELL_WIDTH_PX && clampedPrev > 0) {
          return Math.max(0, targetX - CELL_WIDTH_PX)
        }
        return clampedPrev
      })
    }, [focusedSlot, pwCaret.end, cfCaret.end, state.mismatchIndex, pwChars.length, cfChars.length])

    const updateValues = (nextPw: string, nextCf: string, nextRevealPartial = revealPartialMismatch) => {
      if (!isPwControlled) setUncontrolledPassword(nextPw)
      if (!isCfControlled) setUncontrolledConfirm(nextCf)
      const nextState = computePasswordConfirmState(nextPw, nextCf, minLength, nextRevealPartial)
      onValueChange?.(nextPw, nextCf, nextState)
    }

    const syncCaret = (slot: 'password' | 'confirm', input: HTMLInputElement) => {
      const val = input.value
      const start = splitChars(val.slice(0, input.selectionStart ?? val.length)).length
      const end = splitChars(val.slice(0, input.selectionEnd ?? val.length)).length
      if (slot === 'password') setPwCaret({ start, end })
      else setCfCaret({ start, end })
    }

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const nextPw = e.target.value
      const nextReveal = confirm.length > 0 ? true : revealPartialMismatch
      if (nextReveal !== revealPartialMismatch) setRevealPartialMismatch(nextReveal)
      syncCaret('password', e.target)
      updateValues(nextPw, confirm, nextReveal)
    }

    const handleConfirmChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const nextCf = e.target.value
      let nextReveal = revealPartialMismatch
      if (nextCf.length === 0) {
        nextReveal = false
      } else if (nextCf.length >= password.length && password.length > 0) {
        nextReveal = true
      }
      if (nextReveal !== revealPartialMismatch) setRevealPartialMismatch(nextReveal)
      syncCaret('confirm', e.target)
      updateValues(password, nextCf, nextReveal)
    }

    const handleSlotPointerDown = (
      slot: 'password' | 'confirm',
      e: React.PointerEvent<HTMLDivElement>,
    ) => {
      if (disabled) return
      const target = e.target as HTMLElement
      if (target.closest('button') || target.closest('label')) return

      const input = slot === 'password' ? pwInputRef.current : cfInputRef.current
      const track = slot === 'password' ? pwTrackRef.current : cfTrackRef.current
      if (!input || !track) return

      const rect = track.getBoundingClientRect()
      // Skip manual caret placement when layout box is unavailable (e.g. jsdom / detached tests)
      if (rect.width <= 0) return

      e.preventDefault()
      const relX = e.clientX - rect.left + scrollPx
      const chars = slot === 'password' ? pwChars : cfChars
      const charIdx = Math.max(0, Math.min(chars.length, Math.round(relX / CELL_WIDTH_PX)))
      const codeUnitIdx = chars.slice(0, charIdx).join('').length

      input.focus()
      input.setSelectionRange(codeUnitIdx, codeUnitIdx)
      if (slot === 'password') setPwCaret({ start: charIdx, end: charIdx })
      else setCfCaret({ start: charIdx, end: charIdx })
    }

    const handleCompareToggle = () => {
      if (disabled) return
      const next = !isComparing
      setPwVisible(next)
      setCfVisible(next)
    }

    const statusContent = formatStatus
      ? formatStatus(state, minLength)
      : formatDefaultPasswordStatus(state, minLength, idleHint)

    const renderTrack = (
      slot: 'password' | 'confirm',
      chars: string[],
      visible: boolean,
      caret: CaretRange,
      placeholder?: string,
    ) => {
      const isFocused = focusedSlot === slot
      const showMissingMarker =
        state.status === 'mismatch' &&
        state.mismatchIndex !== null &&
        state.mismatchIndex >= chars.length
      const selStart = Math.min(caret.start, caret.end)
      const selEnd = Math.max(caret.start, caret.end)
      const hasSelection = isFocused && selEnd > selStart

      return (
        <div
          ref={slot === 'password' ? pwTrackRef : cfTrackRef}
          className="vl-pwc__track"
          aria-hidden="true"
        >
          <div
            className="vl-pwc__cells"
            style={{ transform: `translate3d(${-scrollPx}px, 0, 0)` }}
          >
            {hasSelection && (
              <span
                className="vl-pwc__selection"
                style={{
                  left: `${selStart * CELL_WIDTH_PX}px`,
                  width: `${(selEnd - selStart) * CELL_WIDTH_PX}px`,
                }}
              />
            )}

            {chars.length === 0 && !isFocused && placeholder && (
              <span className="vl-pwc__placeholder">{placeholder}</span>
            )}

            {chars.map((ch, idx) => {
              const isMismatchCell = state.status === 'mismatch' && state.mismatchIndex === idx
              const isMatched = state.status === 'match'
              return (
                <span
                  key={`${slot}-${idx}`}
                  className="vl-pwc__cell"
                  data-mismatch={isMismatchCell || undefined}
                  data-match={isMatched || undefined}
                  data-revealed={visible || undefined}
                  style={{ '--vl-pwc-i': idx } as React.CSSProperties}
                >
                  {visible ? (
                    <span className="vl-pwc__char">{ch}</span>
                  ) : (
                    <span className="vl-pwc__dot" />
                  )}
                </span>
              )
            })}

            {showMissingMarker && state.mismatchIndex !== null && (
              <span
                className="vl-pwc__cell vl-pwc__cell--missing"
                data-mismatch="true"
                style={{
                  position: 'absolute',
                  left: `${state.mismatchIndex * CELL_WIDTH_PX}px`,
                }}
              >
                <span className="vl-pwc__missing-dot" />
              </span>
            )}

            {isFocused && !hasSelection && (
              <span
                className="vl-pwc__caret"
                style={{
                  transform: `translate3d(${caret.end * CELL_WIDTH_PX}px, 0, 0)`,
                }}
              />
            )}
          </div>
        </div>
      )
    }

    const beamVisible = state.status === 'mismatch' && state.mismatchIndex !== null
    const beamCol = state.mismatchIndex ?? 0

    return (
      <div
        ref={ref}
        className={cx('vl-pwc', className)}
        data-status={state.status}
        data-disabled={disabled || undefined}
        style={
          {
            '--vl-pwc-cell': `${CELL_WIDTH_PX}px`,
            '--vl-pwc-scroll': `${scrollPx}px`,
          } as React.CSSProperties
        }
        {...props}
      >
        <div className="vl-pwc__stack">
          {/* Clipped horizontal track so the vertical loupe never overlaps the eye toggle */}
          <div className="vl-pwc__beam-clip" aria-hidden="true">
            <div
              className="vl-pwc__beam"
              data-visible={beamVisible || undefined}
              style={
                {
                  '--vl-pwc-beam-col': beamCol,
                } as React.CSSProperties
              }
            />
          </div>

          {/* Top Slot: Password */}
          <div
            className="vl-pwc__slot vl-pwc__slot--top"
            data-focused={focusedSlot === 'password' || undefined}
            onPointerDown={(e) => handleSlotPointerDown('password', e)}
          >
            <div className="vl-pwc__slot-head">
              <label htmlFor={pwId} className="vl-pwc__label">
                {passwordLabel}
              </label>
            </div>
            <div className="vl-pwc__field">
              {renderTrack('password', pwChars, pwVisible, pwCaret, passwordPlaceholder)}
              <input
                ref={pwInputRef}
                id={pwId}
                name={name}
                type={pwVisible ? 'text' : 'password'}
                autoComplete="new-password"
                spellCheck={false}
                autoCapitalize="none"
                disabled={disabled}
                value={password}
                aria-describedby={showStatus ? statusId : undefined}
                aria-invalid={state.status === 'mismatch' ? 'true' : undefined}
                className="vl-pwc__native"
                onChange={handlePasswordChange}
                onSelect={(e) => syncCaret('password', e.currentTarget)}
                onKeyUp={(e) => syncCaret('password', e.currentTarget)}
                onFocus={(e) => {
                  setFocusedSlot('password')
                  syncCaret('password', e.currentTarget)
                }}
                onBlur={() => {
                  setFocusedSlot((cur) => (cur === 'password' ? null : cur))
                }}
              />
            </div>
            <button
              type="button"
              disabled={disabled}
              className="vl-pwc__eye vl-focusable"
              aria-label={pwVisible ? `隐藏${passwordLabel}` : `显示${passwordLabel}`}
              aria-pressed={pwVisible}
              onClick={() => setPwVisible((v) => !v)}
            >
              {pwVisible ? <EyeOffIcon size={15} /> : <EyeIcon size={15} />}
            </button>
          </div>

          {/* Bottom Slot: Confirm Password */}
          <div
            className="vl-pwc__slot vl-pwc__slot--bottom"
            data-focused={focusedSlot === 'confirm' || undefined}
            data-tone={
              state.status === 'mismatch'
                ? 'warning'
                : state.status === 'match'
                  ? 'verified'
                  : undefined
            }
            onPointerDown={(e) => handleSlotPointerDown('confirm', e)}
          >
            <div className="vl-pwc__slot-head">
              <label htmlFor={cfId} className="vl-pwc__label">
                {confirmLabel}
              </label>
              <span
                className="vl-pwc__match-badge"
                data-visible={state.status === 'match' || undefined}
                aria-hidden="true"
              >
                <CheckIcon size={10} strokeWidth={3} />
              </span>
            </div>
            <div className="vl-pwc__field">
              {renderTrack('confirm', cfChars, cfVisible, cfCaret, confirmPlaceholder)}
              <input
                ref={cfInputRef}
                id={cfId}
                name={confirmName}
                type={cfVisible ? 'text' : 'password'}
                autoComplete="new-password"
                spellCheck={false}
                autoCapitalize="none"
                disabled={disabled}
                value={confirm}
                aria-describedby={showStatus ? statusId : undefined}
                aria-invalid={state.status === 'mismatch' ? 'true' : undefined}
                className="vl-pwc__native"
                onChange={handleConfirmChange}
                onSelect={(e) => syncCaret('confirm', e.currentTarget)}
                onKeyUp={(e) => syncCaret('confirm', e.currentTarget)}
                onFocus={(e) => {
                  setFocusedSlot('confirm')
                  syncCaret('confirm', e.currentTarget)
                }}
                onBlur={() => {
                  setFocusedSlot((cur) => (cur === 'confirm' ? null : cur))
                  if (confirm.length > 0) {
                    setRevealPartialMismatch(true)
                  }
                }}
              />
            </div>
            <button
              type="button"
              disabled={disabled}
              className="vl-pwc__eye vl-focusable"
              aria-label={cfVisible ? `隐藏${confirmLabel}` : `显示${confirmLabel}`}
              aria-pressed={cfVisible}
              onClick={() => setCfVisible((v) => !v)}
            >
              {cfVisible ? <EyeOffIcon size={15} /> : <EyeIcon size={15} />}
            </button>
          </div>
        </div>

        {showStatus && (
          <div className="vl-pwc__footer">
            <span id={statusId} className="vl-pwc__status" role="status" aria-live="polite">
              {statusContent}
            </span>
            <button
              type="button"
              disabled={disabled}
              className="vl-pwc__compare vl-focusable"
              data-visible={state.status === 'mismatch' || undefined}
              tabIndex={state.status === 'mismatch' ? 0 : -1}
              aria-hidden={state.status !== 'mismatch'}
              aria-pressed={isComparing}
              onClick={handleCompareToggle}
            >
              {isComparing ? hideCompareLabel : compareLabel}
            </button>
          </div>
        )}
      </div>
    )
  },
)
PasswordConfirm.displayName = 'PasswordConfirm'
