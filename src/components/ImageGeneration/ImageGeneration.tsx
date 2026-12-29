import React from 'react'
import { cx } from '../../core/cx'
import { AlertCircleIcon, ImageSparkIcon, RefreshIcon, SparklesIcon } from '../../core/icons'

export type ImageGenerationStatus = 'idle' | 'generating' | 'ready' | 'error'

export interface ImageGenerationProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Generation phase: idle placeholder, ambient diffusion generating, revealed ready, or error. */
  status?: ImageGenerationStatus
  /** Image URL; when supplied during 'generating', renders as a blurred diffusion preview underneath. */
  src?: string
  /** Accessible alt text for the generated image. */
  alt?: string
  /** CSS aspect-ratio for the frame (e.g. '4 / 3', '1 / 1', '16 / 9'). */
  aspectRatio?: string | number
  /** Optional 0–100 progress percentage during generation; omit for smooth indeterminate glide. */
  progress?: number
  /** Short phase text shown while generating or idle (e.g. '构图与光影细化中…'). */
  stage?: React.ReactNode
  /** Optional prompt caption rendered cleanly at the bottom edge. */
  prompt?: string
  /** Message displayed when status is 'error'. */
  errorMessage?: React.ReactNode
  /** Retry button text in error state. */
  retryLabel?: string
  /** Called when the user clicks the retry button in error state. */
  onRetry?: () => void
  /** Optional overlay controls shown in the top-right corner when ready (e.g. download/upscale). */
  actions?: React.ReactNode
}

export const ImageGeneration = React.forwardRef<HTMLDivElement, ImageGenerationProps>(
  (
    {
      status = 'generating',
      src,
      alt = '生成的图片',
      aspectRatio = '4 / 3',
      progress,
      stage,
      prompt,
      errorMessage = '图片生成失败，请重试',
      retryLabel = '重新生成',
      onRetry,
      actions,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const hasProgress = typeof progress === 'number' && !Number.isNaN(progress)
    const clamped = hasProgress ? Math.min(100, Math.max(0, Math.round(progress))) : undefined
    const resolvedStage = stage ?? (status === 'idle' ? '等待生成图片' : '正在生成图片…')

    return (
      <div
        ref={ref}
        data-status={status}
        aria-busy={status === 'generating' || undefined}
        className={cx(
          'vl-imggen',
          `vl-imggen--${status}`,
          prompt && 'vl-imggen--has-prompt',
          className,
        )}
        style={{ aspectRatio, ...style }}
        {...props}
      >
        {status === 'generating' && (
          <>
            {src && (
              <img
                src={src}
                alt=""
                aria-hidden="true"
                className="vl-imggen__preview"
              />
            )}
            <div className="vl-imggen__aura" aria-hidden="true">
              <span className="vl-imggen__orb vl-imggen__orb--1" />
              <span className="vl-imggen__orb vl-imggen__orb--2" />
              <span className="vl-imggen__orb vl-imggen__orb--3" />
            </div>
            <div className="vl-imggen__sweep" aria-hidden="true" />
            <div className="vl-imggen__center" role="status" aria-live="polite">
              <span className="vl-imggen__badge">
                <SparklesIcon size={15} className="vl-imggen__spark" />
                <span className="vl-imggen__stage">{resolvedStage}</span>
                {clamped !== undefined && (
                  <span className="vl-imggen__percent">{clamped}%</span>
                )}
              </span>
              <div
                className="vl-imggen__bar"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={clamped}
                aria-label={typeof resolvedStage === 'string' ? resolvedStage : '图片生成进度'}
              >
                <div
                  className={cx(
                    'vl-imggen__bar-fill',
                    clamped === undefined && 'vl-imggen__bar-fill--indeterminate',
                  )}
                  style={clamped !== undefined ? { width: `${clamped}%` } : undefined}
                />
              </div>
            </div>
          </>
        )}

        {status === 'ready' && (
          <>
            {src ? (
              <img src={src} alt={alt} className="vl-imggen__img" />
            ) : (
              <div className="vl-imggen__center">
                <span className="vl-imggen__idle-icon" aria-hidden="true">
                  <ImageSparkIcon size={22} />
                </span>
              </div>
            )}
            {actions && <div className="vl-imggen__actions">{actions}</div>}
          </>
        )}

        {status === 'idle' && (
          <div className="vl-imggen__center">
            <span className="vl-imggen__idle-icon" aria-hidden="true">
              <ImageSparkIcon size={22} />
            </span>
            <span className="vl-imggen__idle-text">{resolvedStage}</span>
          </div>
        )}

        {status === 'error' && (
          <div className="vl-imggen__center" role="alert">
            <span className="vl-imggen__error-icon" aria-hidden="true">
              <AlertCircleIcon size={22} />
            </span>
            <span className="vl-imggen__error-text">{errorMessage}</span>
            {onRetry && (
              <button
                type="button"
                className="vl-imggen__retry vl-focusable"
                onClick={onRetry}
              >
                <RefreshIcon size={13} />
                <span>{retryLabel}</span>
              </button>
            )}
          </div>
        )}

        {prompt && (
          <div className="vl-imggen__prompt" title={prompt}>
            <span className="vl-imggen__prompt-text">{prompt}</span>
          </div>
        )}
      </div>
    )
  },
)
ImageGeneration.displayName = 'ImageGeneration'
