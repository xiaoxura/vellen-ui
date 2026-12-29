import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../core/cx'
import { CloseIcon, ImageSparkIcon } from '../../core/icons'
import { useBodyScrollLock, useFocusTrap, useOverlayEscape } from '../../core/overlayStack'

export interface ImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string
  alt: string
  /** Optional aspect-ratio applied to the frame (e.g. '4 / 3', '1 / 1'). */
  aspectRatio?: string | number
  /** Enable click-to-open fullscreen Lightbox preview. */
  preview?: boolean
  /** Optional caption shown inside the Lightbox footer. */
  caption?: React.ReactNode
  /** Custom fallback element shown if loading fails. */
  fallback?: React.ReactNode
  /** Accessible label for the Lightbox close button. */
  closeLabel?: string
  /** Extra class name applied to the outer frame container. */
  frameClassName?: string
}

export const Image = React.forwardRef<HTMLImageElement, ImageProps>(
  (
    {
      src,
      alt,
      aspectRatio,
      preview = false,
      caption,
      fallback,
      closeLabel = '关闭预览',
      frameClassName,
      className,
      style,
      onLoad,
      onError,
      ...imgProps
    },
    ref,
  ) => {
    const [loaded, setLoaded] = useState(false)
    const [failed, setFailed] = useState(false)
    const [lightboxOpen, setLightboxOpen] = useState(false)
    const [zoomed, setZoomed] = useState(false)
    const dialogRef = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
      setLoaded(false)
      setFailed(false)
    }, [src])

    const closeLightbox = () => {
      setLightboxOpen(false)
      setZoomed(false)
    }

    useOverlayEscape(lightboxOpen, closeLightbox)
    useBodyScrollLock(lightboxOpen)
    useFocusTrap(lightboxOpen, dialogRef)

    const canPreview = preview && !failed

    return (
      <>
        <span
          className={cx(
            'vl-image',
            loaded && 'vl-image--loaded',
            failed && 'vl-image--error',
            canPreview && 'vl-image--previewable',
            frameClassName,
          )}
          style={{ aspectRatio, ...style }}
        >
          {failed ? (
            <span className="vl-image__fallback" role="img" aria-label={alt}>
              {fallback ?? (
                <>
                  <ImageSparkIcon size={22} />
                  <span>图片加载失败</span>
                </>
              )}
            </span>
          ) : (
            <img
              ref={ref}
              src={src}
              alt={alt}
              className={cx('vl-image__img', className)}
              onLoad={(e) => {
                setLoaded(true)
                onLoad?.(e)
              }}
              onError={(e) => {
                setFailed(true)
                onError?.(e)
              }}
              {...imgProps}
            />
          )}

          {canPreview && (
            <button
              type="button"
              aria-label={`放大查看 ${alt}`}
              className="vl-image__trigger vl-focusable"
              onClick={() => setLightboxOpen(true)}
            >
              <span className="vl-image__pill">预览</span>
            </button>
          )}
        </span>

        {lightboxOpen &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={alt}
              className="vl-lightbox"
              onMouseDown={(e) => {
                if (e.target === e.currentTarget) closeLightbox()
              }}
            >
              <div ref={dialogRef} tabIndex={-1} className="vl-lightbox__stage">
                <div className="vl-lightbox__bar">
                  <button
                    type="button"
                    className="vl-lightbox__btn vl-focusable"
                    onClick={() => setZoomed((z) => !z)}
                  >
                    {zoomed ? '还原 100%' : '放大查看'}
                  </button>
                  <button
                    type="button"
                    aria-label={closeLabel}
                    className="vl-lightbox__close vl-focusable"
                    onClick={closeLightbox}
                  >
                    <CloseIcon size={18} />
                  </button>
                </div>
                <img
                  src={src}
                  alt={alt}
                  data-zoomed={zoomed ? 'true' : undefined}
                  className="vl-lightbox__img"
                  onClick={() => setZoomed((z) => !z)}
                />
                {(caption ?? alt) && <div className="vl-lightbox__caption">{caption ?? alt}</div>}
              </div>
            </div>,
            document.body,
          )}
      </>
    )
  },
)
Image.displayName = 'Image'
