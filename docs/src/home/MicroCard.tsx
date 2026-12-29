import type React from 'react'

/** 首页小卡片：灰色小标题 + 可选右侧补充信息；传 media 时顶部放满幅插画 */
export function MicroCard({
  title, extra, media, children,
}: {
  title?: string
  extra?: React.ReactNode
  media?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <article className={media ? 'micro-card micro-card--media' : 'micro-card'} aria-label={title}>
      {media && <div className="micro-card__media">{media}</div>}
      <div className="micro-card__inner">
        {title && (
          <div className="micro-card__head">
            <h2 className="micro-card__title">{title}</h2>
            {extra && <span className="micro-card__extra">{extra}</span>}
          </div>
        )}
        <div className="micro-card__body">{children}</div>
      </div>
    </article>
  )
}
