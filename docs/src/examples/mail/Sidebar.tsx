import { Button, Progress, SlidingNav } from 'vellen-ui'
import { MailIcon } from '../../home/showcaseArt'
import { FOLDERS, LABELS } from './data'
import {
  ArchiveIcon,
  ComposeIcon,
  DraftIcon,
  InboxFolderIcon,
  SendIcon,
  SnoozeIcon,
  StarToggleIcon,
  TrashIcon,
} from './icons'
import type { FolderId, LabelId } from './types'

interface SidebarProps {
  activeFolder: FolderId
  activeLabel: LabelId | null
  folderCounts: Record<FolderId, number>
  labelCounts: Record<LabelId, number>
  onSelectFolder: (folder: FolderId) => void
  onSelectLabel: (label: LabelId) => void
  onCompose: () => void
}

function FolderGlyph({ id }: { id: FolderId }) {
  switch (id) {
    case 'inbox':
      return <InboxFolderIcon size={16} />
    case 'starred':
      return <StarToggleIcon size={16} />
    case 'sent':
      return <SendIcon size={16} />
    case 'drafts':
      return <DraftIcon size={16} />
    case 'snoozed':
      return <SnoozeIcon size={16} />
    case 'archive':
      return <ArchiveIcon size={16} />
    case 'trash':
      return <TrashIcon size={16} />
  }
}

export function Sidebar({
  activeFolder,
  activeLabel,
  folderCounts,
  labelCounts,
  onSelectFolder,
  onSelectLabel,
  onCompose,
}: SidebarProps) {
  return (
    <aside className="app-sidebar ml-sidebar" aria-label="邮箱导航">
      <div className="ml-sidebar__top">
        <div className="app-brand">
          <span className="app-brand__mark" aria-hidden="true">
            <MailIcon size={15} />
          </span>
          <span className="ml-brand__text">
            <span>轻信</span>
            <span className="ml-brand__addr">linqi@qingxin.mail</span>
          </span>
        </div>

        <Button
          variant="primary"
          size="md"
          block
          className="ml-compose-btn"
          leading={<ComposeIcon size={15} />}
          onClick={onCompose}
        >
          写信
        </Button>
      </div>

      <SlidingNav className="app-nav ml-folder-nav" pillVariant="raised" aria-label="文件夹">
        {FOLDERS.map((folder) => {
          const isActive = activeLabel === null && activeFolder === folder.id
          const count = folderCounts[folder.id]
          const showCount =
            count > 0 &&
            (folder.id === 'inbox' ||
              folder.id === 'starred' ||
              folder.id === 'drafts' ||
              folder.id === 'snoozed' ||
              folder.id === 'trash')

          return (
            <button
              key={folder.id}
              type="button"
              className="app-nav__item vl-focusable"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectFolder(folder.id)}
            >
              <FolderGlyph id={folder.id} />
              <span>{folder.label}</span>
              {showCount && (
                <span
                  className={
                    folder.id === 'inbox'
                      ? 'app-nav__count ml-nav-count--unread'
                      : 'app-nav__count'
                  }
                >
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </SlidingNav>

      <div className="ml-sidebar__section">
        <div className="app-nav__label">标签</div>
        <nav className="app-nav ml-label-nav" aria-label="标签筛选">
          {LABELS.map((item) => {
            const isActive = activeLabel === item.id
            const count = labelCounts[item.id]
            return (
              <button
                key={item.id}
                type="button"
                className="app-nav__item vl-focusable"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectLabel(item.id)}
              >
                <span className={`ml-dot ${item.dotClass}`} aria-hidden="true" />
                <span>{item.label}</span>
                {count > 0 && <span className="app-nav__count">{count}</span>}
              </button>
            )
          })}
        </nav>
      </div>

      <div className="ml-storage" aria-label="存储空间用量">
        <Progress value={64} size="sm" label="云端空间" showValue />
        <p className="ml-storage__meta app-num">已用 9.6 GB · 共 15 GB</p>
      </div>
    </aside>
  )
}
