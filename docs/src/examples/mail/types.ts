export type FolderId =
  | 'inbox'
  | 'starred'
  | 'sent'
  | 'drafts'
  | 'snoozed'
  | 'archive'
  | 'trash'

export type StoredFolder = Exclude<FolderId, 'starred'>

export type LabelId = 'work' | 'family' | 'billing' | 'travel'

export type AvatarTone = 'blue' | 'teal' | 'amber' | 'rose' | 'violet' | 'slate'

export type MailFilter = 'all' | 'unread'

export interface Contact {
  name: string
  email: string
  role?: string
  tone: AvatarTone
}

export interface Attachment {
  id: string
  name: string
  size: string
  kind: 'pdf' | 'sheet' | 'image' | 'doc' | 'zip'
}

export interface ThreadReply {
  id: string
  sender: Contact
  sentAt: string
  body: string[]
}

export interface MailMessage {
  id: string
  folder: StoredFolder
  sender: Contact
  recipient: string
  cc?: string
  subject: string
  snippet: string
  body: string[]
  relativeTime: string
  fullTime: string
  unread: boolean
  starred: boolean
  labels: LabelId[]
  attachments: Attachment[]
  snoozeUntil?: string
  replies?: ThreadReply[]
}

export interface FolderMeta {
  id: FolderId
  label: string
}

export interface LabelMeta {
  id: LabelId
  label: string
  dotClass: string
}

export interface ComposeDraftState {
  mode: 'new' | 'draft' | 'forward' | 'reply'
  draftId?: string
  to: string
  subject: string
  body: string
  labels: LabelId[]
}
