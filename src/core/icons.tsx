import type React from 'react'

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number
}

function svgDefaults(size: number): React.SVGProps<SVGSVGElement> {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }
}

export function CloseIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  )
}

export function CheckIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

export function ChevronDownIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

export function EyeIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

export function EyeOffIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
      <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
      <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
      <path d="m2 2 20 20" />
    </svg>
  )
}

export function SpinnerIcon({ size = 14, className, ...props }: IconProps) {
  return (
    <svg
      {...svgDefaults(size)}
      className={className ? `vl-spin ${className}` : 'vl-spin'}
      {...props}
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  )
}

export function CheckCircleIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}

export function InfoCircleIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  )
}

export function AlertTriangleIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  )
}

export function AlertCircleIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </svg>
  )
}

export function SunIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  )
}

export function MoonIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  )
}

export function PaletteIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2Z" />
    </svg>
  )
}

export function SearchIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  )
}

export function ChevronLeftIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <path d="m15 18-6-6 6-6" />
    </svg>
  )
}

export function ChevronRightIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <path d="m9 18 6-6-6-6" />
    </svg>
  )
}

export function ChevronsLeftIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <path d="m11 17-5-5 5-5" />
      <path d="m18 17-5-5 5-5" />
    </svg>
  )
}

export function ChevronsRightIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <path d="m6 17 5-5-5-5" />
      <path d="m13 17 5-5-5-5" />
    </svg>
  )
}

export function CalendarIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
    </svg>
  )
}

export function ClockIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

export function PipetteIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <path d="m2 22 1-1h3l9-9" />
      <path d="M3 21v-3l9-9" />
      <path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z" />
    </svg>
  )
}

export function MinusIcon({ size = 12, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <path d="M5 12h14" />
    </svg>
  )
}

export interface SortIconProps extends Omit<IconProps, 'order'> {
  order?: 'asc' | 'desc' | null
}

export function SortIcon({ size = 13, order = null, ...props }: SortIconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <path d="m8 9 4-4 4 4" opacity={order === 'desc' ? 0.32 : order === 'asc' ? 1 : 0.55} />
      <path d="m16 15-4 4-4-4" opacity={order === 'asc' ? 0.32 : order === 'desc' ? 1 : 0.55} />
    </svg>
  )
}

export function CopyIcon({ size = 13, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <rect width="14" height="14" x="8" y="8" rx="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  )
}

export function UploadCloudIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2" />
      <path d="M12 12v9" />
      <path d="m16 16-4-4-4 4" />
    </svg>
  )
}

export function InboxIcon({ size = 22, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  )
}

export function DensityIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg {...svgDefaults(size)} {...props}>
      <path d="M4 4h16" />
      <path d="M4 20h16" />
      <path d="m9 9 3-3 3 3" />
      <path d="m9 15 3 3 3-3" />
      <path d="M12 6v12" />
    </svg>
  )
}
