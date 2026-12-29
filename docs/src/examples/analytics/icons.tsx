import type React from 'react'

type IconProps = React.SVGProps<SVGSVGElement> & { size?: number }

function Icon({ size = 16, children, ...props }: IconProps & { children: React.ReactNode }) {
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

export const BrandMarkIcon = (p: IconProps) => (
  <Icon {...p} strokeWidth={2.1}>
    <path d="M4 17 9.5 11.5 13.5 15 20 7.5" />
    <path d="M15.5 7.5H20V12" />
  </Icon>
)

export const OverviewIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3.5" y="3.5" width="7" height="8" rx="2" />
    <rect x="13.5" y="3.5" width="7" height="5" rx="2" />
    <rect x="13.5" y="11.5" width="7" height="9" rx="2" />
    <rect x="3.5" y="14.5" width="7" height="6" rx="2" />
  </Icon>
)

export const CustomersIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="9.5" cy="8" r="3.5" />
    <path d="M3.5 19.5a6 6 0 0 1 12 0" />
    <path d="M16.5 5.5a3 3 0 0 1 0 5.5" />
    <path d="M18 14.5a4.5 4.5 0 0 1 3 4.5" />
  </Icon>
)

export const ChannelsIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 6h16l-5.5 6.5v5.5l-5 2v-7.5L4 6Z" />
  </Icon>
)

export const ReportsIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6.5 3.5h8L19.5 8.5V19a1.5 1.5 0 0 1-1.5 1.5h-11.5A1.5 1.5 0 0 1 5 19V5a1.5 1.5 0 0 1 1.5-1.5Z" />
    <path d="M14 3.5V9h5.5" />
    <path d="M8.5 13h7M8.5 16.5h4.5" />
  </Icon>
)

export const DownloadIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 4v11" />
    <path d="m7.5 11.5 4.5 4.5 4.5-4.5" />
    <path d="M4.5 19.5h15" />
  </Icon>
)

export const ArrowUpIcon = (p: IconProps) => (
  <Icon {...p} strokeWidth={2.2}>
    <path d="M7 17 17 7" />
    <path d="M9 7h8v8" />
  </Icon>
)

export const ArrowDownIcon = (p: IconProps) => (
  <Icon {...p} strokeWidth={2.2}>
    <path d="M7 7 17 17" />
    <path d="M17 9v8H9" />
  </Icon>
)

export const CouponIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4V7.5Z" />
    <path d="M10 6v12" strokeDasharray="2 2.5" />
  </Icon>
)

export const SendIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M20.5 3.5 10 14" />
    <path d="M20.5 3.5 14 20.5l-4-6.5-6.5-4 17-6.5Z" />
  </Icon>
)

export const FilterResetIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" />
    <path d="M3.5 4.5V9H8" />
  </Icon>
)
