import type React from 'react'

/* ==========================================================================
 * Home showcase artwork: stroke icons + tinted illustrations.
 * Docs-only. Every color is derived from --vl-* tokens via CSS classes in
 * showcase.css, so the art follows theme and light/dark mode automatically.
 * ========================================================================== */

type IconProps = React.SVGProps<SVGSVGElement> & { size?: number }

function Svg({ size = 16, children, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  )
}

export const MailIcon = (p: IconProps) => (
  <Svg {...p}><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></Svg>
)
export const PlusIcon = (p: IconProps) => (
  <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>
)
export const HeartIcon = ({ filled, ...p }: IconProps & { filled?: boolean }) => (
  <Svg {...p} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
  </Svg>
)
export const BagIcon = (p: IconProps) => (
  <Svg {...p}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V7a3 3 0 0 1 6 0v1" /></Svg>
)
export const PhoneIcon = (p: IconProps) => (
  <Svg {...p}><rect x="7" y="3" width="10" height="18" rx="2.5" /><path d="M11 18h2" /></Svg>
)
export const KeyIcon = (p: IconProps) => (
  <Svg {...p}><circle cx="8" cy="15" r="4" /><path d="m11 12 8-8M16 7l2 2M14 9l1.5 1.5" /></Svg>
)
export const LinkIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </Svg>
)
export const ImageIcon = (p: IconProps) => (
  <Svg {...p}><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="1.6" /><path d="m4 18 5-5 4 4 2.5-2.5L20 19" /></Svg>
)
export const ClipIcon = (p: IconProps) => (
  <Svg {...p}><path d="m20 11-8 8a5 5 0 0 1-7-7l8-8a3.3 3.3 0 0 1 4.7 4.7l-8 8a1.7 1.7 0 0 1-2.4-2.4l7.3-7.3" /></Svg>
)
export const CommentIcon = (p: IconProps) => (
  <Svg {...p}><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4A8 8 0 1 1 20 12Z" /></Svg>
)
export const MoreIcon = (p: IconProps) => (
  <Svg {...p} strokeWidth={2.6}><path d="M6 12h.01M12 12h.01M18 12h.01" /></Svg>
)
export const UserIcon = (p: IconProps) => (
  <Svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" /></Svg>
)
export const WindowIcon = (p: IconProps) => (
  <Svg {...p}><rect x="3.5" y="4.5" width="17" height="15" rx="3" /><path d="M3.5 9h17" /></Svg>
)
export const SidebarIcon = (p: IconProps) => (
  <Svg {...p}><rect x="3.5" y="4.5" width="17" height="15" rx="3" /><path d="M14.5 4.5v15" /></Svg>
)
export const SheetIcon = (p: IconProps) => (
  <Svg {...p}><path d="M4 20h16" /><path d="M12 16V5M7 10l5-5 5 5" /></Svg>
)
export const TrendUpIcon = (p: IconProps) => (
  <Svg {...p} strokeWidth={2.2}><path d="M12 19V5M6 11l6-6 6 6" /></Svg>
)
export const BellIcon = (p: IconProps) => (
  <Svg {...p}><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16Z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></Svg>
)
export const UndoIcon = (p: IconProps) => (
  <Svg {...p}><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></Svg>
)
export const SparkIcon = (p: IconProps) => (
  <Svg {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" /></Svg>
)
/** 商品主图：一只带蒸汽的陶瓷杯，杯身跟随当前主题强调色 */
export function MugArt() {
  return (
    <svg className="art" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect className="art-bg-accent" width="400" height="260" />
      <circle className="art-blob-accent" cx="330" cy="40" r="100" />
      <circle className="art-blob-accent" cx="54" cy="236" r="70" opacity="0.7" />
      <ellipse className="art-shadow" cx="196" cy="214" rx="118" ry="16" />
      <ellipse className="art-plate" cx="196" cy="206" rx="112" ry="20" />
      <ellipse className="art-plate-rim" cx="196" cy="202" rx="84" ry="12" />
      <path className="art-accent-deep" d="M278 118c34 0 38 54 0 58" strokeWidth="16" fill="none" strokeLinecap="round" />
      <path className="art-accent" d="M124 96h150v68c0 26-20 44-46 44h-58c-26 0-46-18-46-44V96Z" />
      <ellipse className="art-accent-deep" cx="199" cy="96" rx="75" ry="13" />
      <ellipse className="art-coffee" cx="199" cy="97" rx="64" ry="8" />
      <rect className="art-label" x="160" y="132" width="78" height="30" rx="9" />
      <rect className="art-accent-deep" x="172" y="142" width="40" height="5" rx="2.5" opacity="0.75" />
      <rect className="art-accent-deep" x="172" y="151" width="24" height="4" rx="2" opacity="0.45" />
      <path className="art-steam" d="M178 74c-10-12 10-18 0-32M202 70c-10-12 10-18 0-32M226 74c-10-12 10-18 0-32" />
    </svg>
  )
}

export type ThumbKind = 'lamp' | 'plant' | 'camera'

/** 小缩略图：台灯 / 绿植 / 相机，各自一种柔和底色 */
export function ThumbArt({ kind }: { kind: ThumbKind }) {
  return (
    <svg className={`art art-thumb art-thumb--${kind}`} viewBox="0 0 120 120" aria-hidden="true">
      <rect className="art-thumb__bg" width="120" height="120" />
      <circle className="art-thumb__blob" cx="96" cy="22" r="34" />
      {kind === 'lamp' && (
        <g>
          <path className="art-thumb__main" d="M40 30h40l12 30H28l12-30Z" />
          <rect className="art-thumb__ink" x="57" y="60" width="6" height="34" rx="3" />
          <rect className="art-thumb__ink" x="38" y="92" width="44" height="8" rx="4" />
          <ellipse className="art-thumb__glow" cx="60" cy="64" rx="26" ry="5" />
        </g>
      )}
      {kind === 'plant' && (
        <g>
          <path className="art-thumb__leaf" d="M60 70C38 64 30 44 34 30c18 2 28 18 26 40Z" />
          <path className="art-thumb__leaf2" d="M60 70c18-8 28-28 22-44-16 6-24 24-22 44Z" />
          <path className="art-thumb__leaf" d="M60 72c-4-14 2-30 0-46" strokeWidth="3" fill="none" />
          <path className="art-thumb__main" d="M38 70h44l-6 30H44l-6-30Z" />
          <rect className="art-thumb__ink" x="35" y="66" width="50" height="8" rx="4" />
        </g>
      )}
      {kind === 'camera' && (
        <g>
          <rect className="art-thumb__main" x="22" y="40" width="76" height="52" rx="12" />
          <rect className="art-thumb__main" x="42" y="32" width="24" height="12" rx="4" />
          <circle className="art-thumb__ink" cx="60" cy="66" r="18" />
          <circle className="art-thumb__lens" cx="60" cy="66" r="11" />
          <circle className="art-thumb__hi" cx="55" cy="61" r="3.5" />
          <rect className="art-thumb__hi" x="80" y="48" width="9" height="5" rx="2.5" />
        </g>
      )}
    </svg>
  )
}

/** 环形进度：描边跟随强调色，中心显示百分比 */
export function ProgressRing({ value, size = 76, label }: { value: number; size?: number; label: string }) {
  const r = 30
  const c = 2 * Math.PI * r
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <div className="ring" style={{ width: size, height: size }} role="img" aria-label={`${label} ${clamped}%`}>
      <svg viewBox="0 0 76 76" width={size} height={size} aria-hidden="true">
        <circle className="ring__track" cx="38" cy="38" r={r} />
        <circle
          className="ring__bar"
          cx="38"
          cy="38"
          r={r}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - clamped / 100)}
        />
      </svg>
      <span className="ring__value">{clamped}</span>
    </div>
  )
}
