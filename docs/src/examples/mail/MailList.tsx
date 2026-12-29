import type React from 'react'
import { useEffect, useRef } from 'react'
import { Avatar, Button, EmptyState, Input, Segmented } from 'vellen-ui'
import { SearchIcon } from '../../../../src/core/icons'
import { ClipIcon, MailIcon } from '../../home/showcaseArt'
import { LABELS } from './data'
import { ComposeIcon, StarToggleIcon, TrashIcon } from './icons'
import type { FolderId, LabelId, MailFilter, MailMessage } from './types'

interface MailListProps {
  title: string
  activeFolder: FolderId
  activeLabel: LabelId | null
  messages: MailMessage[]
  totalInView: number
  unreadInView: number
  selectedId: string | null
  search: string
  filter: MailFilter
  onSearchChange: (value: string) => void
  onFilterChange: (value: MailFilter) => void
  onSelectMessage: (id: string) => void
  onToggleStar: (id: string) => void
  onMarkAllRead: () => void
  onEmptyTrash: () => void
  onCompose: () => void
}

const LABEL_MAP = new Map(LABELS.map((l) => [l.id, l]))

export function MailList({
  title,
  activeFolder,
  activeLabel,
  messages,
  totalInView,
  unreadInView,
  selectedId,
  search,
  filter,
  onSearchChange,
  onFilterChange,
  onSelectMessage,
  onToggleStar,
  onMarkAllRead,
  onEmptyTrash,
  onCompose,
}: MailListProps) {
  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map())

  useEffect(() => {
    if (!selectedId) return
    const el = rowRefs.current.get(selectedId)
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest' })
    }
  }, [selectedId])

  const handleListKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (messages.length === 0) return
    if (
      e.key !== 'ArrowDown' &&
      e.key !== 'ArrowUp' &&
      e.key !== 'Home' &&
      e.key !== 'End'
    ) {
      return
    }
    e.preventDefault()

    const currentIdx = messages.findIndex((m) => m.id === selectedId)
    let nextIdx = 0
    if (e.key === 'ArrowDown') {
      nextIdx = currentIdx < 0 ? 0 : Math.min(messages.length - 1, currentIdx + 1)
    } else if (e.key === 'ArrowUp') {
      nextIdx = currentIdx <= 0 ? 0 : currentIdx - 1
    } else if (e.key === 'Home') {
      nextIdx = 0
    } else if (e.key === 'End') {
      nextIdx = messages.length - 1
    }

    const target = messages[nextIdx]
    if (target) {
      onSelectMessage(target.id)
    }
  }

  const hasQuery = search.trim().length > 0
  const isTrash = activeLabel === null && activeFolder === 'trash'

  return (
    <section className="ml-list-pane" aria-label="邮件列表栏">
      <header className="ml-list-head">
        <div className="ml-list-head__meta">
          <h2 className="ml-list-head__title">{title}</h2>
          <span className="ml-list-head__count app-num">{totalInView} 封</span>
        </div>

        <div className="ml-list-head__actions">
          {isTrash && totalInView > 0 ? (
            <Button
              size="xs"
              variant="danger"
              leading={<TrashIcon size={12} />}
              onClick={onEmptyTrash}
            >
              清空
            </Button>
          ) : unreadInView > 0 ? (
            <Button size="xs" variant="ghost" onClick={onMarkAllRead}>
              全部已读
            </Button>
          ) : null}
        </div>
      </header>

      <div className="ml-list-controls">
        <Input
          size="sm"
          clearable
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          onClear={() => onSearchChange('')}
          leading={<SearchIcon size={14} />}
          placeholder="搜索发件人、主题或正文"
          aria-label="搜索邮件"
        />

        <Segmented<MailFilter>
          size="sm"
          block
          aria-label="邮件状态筛选"
          value={filter}
          onChange={onFilterChange}
          options={[
            { value: 'all', label: '全部' },
            {
              value: 'unread',
              label: unreadInView > 0 ? `未读 (${unreadInView})` : '未读',
            },
          ]}
        />
      </div>

      {messages.length === 0 ? (
        <div className="ml-list-empty">
          <EmptyState
            compact
            icon={<MailIcon size={18} />}
            title={
              hasQuery
                ? '没有找到匹配的邮件'
                : filter === 'unread'
                  ? '没有未读邮件'
                  : `${title}为空`
            }
            description={
              hasQuery
                ? '试试更换发件人、关键词，或清除搜索条件。'
                : filter === 'unread'
                  ? '当前视图里的邮件已经全部处理完毕。'
                  : '这里暂时还没有邮件记录。'
            }
            action={
              hasQuery ? (
                <Button size="xs" variant="secondary" onClick={() => onSearchChange('')}>
                  清除搜索
                </Button>
              ) : filter === 'unread' ? (
                <Button size="xs" variant="secondary" onClick={() => onFilterChange('all')}>
                  查看全部
                </Button>
              ) : (
                <Button
                  size="xs"
                  variant="secondary"
                  leading={<ComposeIcon size={12} />}
                  onClick={onCompose}
                >
                  写一封新邮件
                </Button>
              )
            }
          />
        </div>
      ) : (
        <div
          className="ml-list-scroll vl-focusable"
          role="listbox"
          tabIndex={0}
          aria-label={`${title}邮件列表`}
          aria-activedescendant={selectedId ? `ml-row-${selectedId}` : undefined}
          onKeyDown={handleListKeyDown}
        >
          {messages.map((msg) => {
            const isSelected = msg.id === selectedId
            const isOutgoing = msg.folder === 'sent' || msg.folder === 'drafts'
            const displaySender = isOutgoing
              ? `收件人：${msg.recipient.split('@')[0] || '未填写'}`
              : msg.sender.name

            return (
              <div
                key={msg.id}
                id={`ml-row-${msg.id}`}
                ref={(node) => {
                  if (node) rowRefs.current.set(msg.id, node)
                  else rowRefs.current.delete(msg.id)
                }}
                role="option"
                aria-selected={isSelected}
                data-selected={isSelected ? 'true' : undefined}
                data-unread={msg.unread ? 'true' : undefined}
                className="ml-item"
                onClick={() => onSelectMessage(msg.id)}
              >
                <div className="ml-item__aside">
                  <span
                    className={
                      msg.unread ? 'ml-item__unread is-unread' : 'ml-item__unread'
                    }
                    aria-hidden="true"
                  />
                  <Avatar
                    name={msg.sender.name}
                    size="sm"
                    className={`ml-avatar ml-avatar--${msg.sender.tone}`}
                  />
                </div>

                <div className="ml-item__body">
                  <div className="ml-item__top">
                    <span className="ml-item__sender">{displaySender}</span>
                    <span className="ml-item__meta">
                      {msg.attachments.length > 0 && (
                        <ClipIcon size={12} className="ml-item__clip" />
                      )}
                      <time className="ml-item__time app-num">{msg.relativeTime}</time>
                    </span>
                  </div>

                  <div className="ml-item__mid">
                    <span className="ml-item__subject">
                      {msg.folder === 'drafts' && (
                        <span className="ml-item__draft-tag">草稿</span>
                      )}
                      {msg.subject}
                    </span>
                    <button
                      type="button"
                      className={
                        msg.starred
                          ? 'ml-star-btn is-starred vl-focusable'
                          : 'ml-star-btn vl-focusable'
                      }
                      aria-label={msg.starred ? '取消星标' : '加星标'}
                      aria-pressed={msg.starred}
                      onClick={(e) => {
                        e.stopPropagation()
                        onToggleStar(msg.id)
                      }}
                    >
                      <StarToggleIcon size={14} filled={msg.starred} />
                    </button>
                  </div>

                  <p className="ml-item__snippet">{msg.snippet}</p>

                  {msg.labels.length > 0 && (
                    <div className="ml-item__labels">
                      {msg.labels.map((labelId) => {
                        const meta = LABEL_MAP.get(labelId)
                        if (!meta) return null
                        return (
                          <span key={labelId} className="ml-chip">
                            <span
                              className={`ml-dot ${meta.dotClass}`}
                              aria-hidden="true"
                            />
                            {meta.label}
                          </span>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
