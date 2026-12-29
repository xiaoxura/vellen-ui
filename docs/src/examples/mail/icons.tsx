import type React from 'react'

type IconProps = React.SVGProps<SVGSVGElement> & { size?: number }

function Icon({
  size = 16,
  children,
  ...props
}: IconProps & { children: React.ReactNode }) {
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

export const ComposeIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </Icon>
)

export const InboxFolderIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 13h4.2l1.6 2.5h4.4L15.8 13H20" />
    <path d="M5.6 5.5 3.5 13v5a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-5l-2.1-7.5A2 2 0 0 0 16.5 4h-9a2 2 0 0 0-1.9 1.5Z" />
  </Icon>
)

export const StarToggleIcon = ({
  filled,
  ...p
}: IconProps & { filled?: boolean }) => (
  <Icon {...p} fill={filled ? 'currentColor' : 'none'}>
    <path d="m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.5Z" />
  </Icon>
)

export const SendIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M21 3 10 14" />
    <path d="m21 3-6.5 18a.6.6 0 0 1-1.1 0L10 14l-7-3.4a.6.6 0 0 1 0-1.1L21 3Z" />
  </Icon>
)

export const DraftIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
    <path d="M14 3v5h5" />
    <path d="M9 13h6M9 17h4" />
  </Icon>
)

export const SnoozeIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5V12l3 2" />
  </Icon>
)

export const ArchiveIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="4" width="18" height="4.5" rx="1.5" />
    <path d="M5 8.5V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5" />
    <path d="M10 13h4" />
  </Icon>
)

export const TrashIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 7h16" />
    <path d="M9 7V4.8a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1V7" />
    <path d="M6.5 7 7.4 19a2 2 0 0 0 2 1.8h5.2a2 2 0 0 0 2-1.8L17.5 7" />
    <path d="M10 11.5v5M14 11.5v5" />
  </Icon>
)

export const ReplyIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M9 14 4 9l5-5" />
    <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5V19" />
  </Icon>
)

export const ForwardIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m15 14 5-5-5-5" />
    <path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5V19" />
  </Icon>
)

export const MarkUnreadIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7 8 5.5L20 7" />
    <circle cx="19" cy="6" r="2.2" fill="currentColor" stroke="none" />
  </Icon>
)

export const LabelTagIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4.5 7.5A2 2 0 0 1 6.5 5.5h5.2a2 2 0 0 1 1.4.6l6.4 6.4a2 2 0 0 1 0 2.8l-4.2 4.2a2 2 0 0 1-2.8 0l-6.4-6.4a2 2 0 0 1-.6-1.4V7.5Z" />
    <circle cx="9" cy="9.5" r="1.1" fill="currentColor" stroke="none" />
  </Icon>
)

export const ArrowLeftIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m15 18-6-6 6-6" />
  </Icon>
)

export const FileDocIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
    <path d="M14 3v5h5" />
  </Icon>
)

export const DownloadIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 4v11" />
    <path d="m7.5 11.5 4.5 4.5 4.5-4.5" />
    <path d="M4.5 19.5h15" />
  </Icon>
)

export const RestoreInboxIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 13h4.2l1.6 2.5h4.4L15.8 13H20" />
    <path d="M12 3v7M9 7l3 3 3-3" />
    <path d="M5 10.5 3.5 13v5a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-5L19 10.5" />
  </Icon>
)

export const PrinterIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M7 8V4h10v4" />
    <rect x="4" y="8" width="16" height="8" rx="2" />
    <path d="M7 14h10v6H7z" />
  </Icon>
)
