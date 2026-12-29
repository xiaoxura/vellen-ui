import type React from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Avatar,
  Badge,
  Button,
  Divider,
  DropdownMenu,
  EmptyState,
  Tag,
  Textarea,
  Tooltip,
  toast,
  type DropdownMenuEntry,
} from 'vellen-ui'
import { CheckIcon } from '../../../../src/core/icons'
import { MailIcon, MoreIcon } from '../../home/showcaseArt'
import { LABELS } from './data'
import {
  ArchiveIcon,
  ArrowLeftIcon,
  ComposeIcon,
  DownloadIcon,
  FileDocIcon,
  ForwardIcon,
  MarkUnreadIcon,
  PrinterIcon,
  ReplyIcon,
  RestoreInboxIcon,
  SendIcon,
  SnoozeIcon,
  StarToggleIcon,
  TrashIcon,
} from './icons'
import type { LabelId, MailMessage } from './types'

interface ReaderProps {
  message: MailMessage | null
  onBack: () => void
  onToggleStar: (id: string) => void
  onToggleUnread: (id: string) => void
  onArchive: (id: string) => void
  onRestoreInbox: (id: string) => void
  onSnooze: (id: string) => void
  onDelete: (id: string) => void
  onToggleLabel: (id: string, label: LabelId) => void
  onSelectLabel: (label: LabelId) => void
  onForward: (message: MailMessage) => void
  onEditDraft: (message: MailMessage) => void
  onQuickReply: (message: MailMessage, body: string) => void
  onOpenFullReply: (message: MailMessage, initialText: string) => void
  onCompose: () => void
}

const LABEL_MAP = new Map(LABELS.map((l) => [l.id, l]))

const FOLDER_BADGE: Record<string, string> = {
  drafts: '草稿',
  snoozed: '稍后处理',
  archive: '已归档',
  trash: '垃圾箱',
  sent: '已发送',
}

const KIND_TAG: Record<string, string> = {
  pdf: 'PDF',
  sheet: '表格',
  image: '图片',
  doc: '文档',
  zip: '压缩包',
}

export function Reader({
  message,
  onBack,
  onToggleStar,
  onToggleUnread,
  onArchive,
  onRestoreInbox,
  onSnooze,
  onDelete,
  onToggleLabel,
  onSelectLabel,
  onForward,
  onEditDraft,
  onQuickReply,
  onOpenFullReply,
  onCompose,
}: ReaderProps) {
  const [replyText, setReplyText] = useState('')
  const replyRef = useRef<HTMLTextAreaElement | null>(null)
  const scrollRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setReplyText('')
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0
    }
  }, [message?.id])

  const moreMenuItems = useMemo<DropdownMenuEntry[]>(() => {
    if (!message) return []
    const items: DropdownMenuEntry[] = [
      { kind: 'label', id: 'lbl-tags', label: '移动到标签' },
      ...LABELS.map((l) => {
        const active = message.labels.includes(l.id)
        return {
          id: `tag-${l.id}`,
          label: l.label,
          icon: active ? (
            <CheckIcon size={13} />
          ) : (
            <span className={`ml-dot ${l.dotClass}`} aria-hidden="true" />
          ),
          onSelect: () => onToggleLabel(message.id, l.id),
        }
      }),
      { kind: 'separator', id: 'sep-move' },
      {
        id: 'act-snooze',
        label: '移至稍后处理',
        icon: <SnoozeIcon size={14} />,
        disabled: message.folder === 'snoozed',
        onSelect: () => onSnooze(message.id),
      },
      {
        id: 'act-inbox',
        label: '恢复到收件箱',
        icon: <RestoreInboxIcon size={14} />,
        disabled: message.folder === 'inbox' || message.folder === 'sent',
        onSelect: () => onRestoreInbox(message.id),
      },
      { kind: 'separator', id: 'sep-print' },
      {
        id: 'act-print',
        label: '打印此邮件',
        icon: <PrinterIcon size={14} />,
        onSelect: () => toast.info('已准备打印预览'),
      },
    ]
    return items
  }, [message, onRestoreInbox, onSnooze, onToggleLabel])

  if (!message) {
    return (
      <section className="ml-reader-pane ml-reader-pane--empty" aria-label="邮件正文">
        <EmptyState
          icon={<MailIcon size={20} />}
          title="选择一封邮件开始阅读"
          description="点击左侧列表中的任意邮件，或使用方向键 ↑ / ↓ 快速浏览。"
          action={
            <Button
              size="sm"
              variant="secondary"
              leading={<ComposeIcon size={14} />}
              onClick={onCompose}
            >
              写新邮件
            </Button>
          }
        />
      </section>
    )
  }

  const canReply = message.folder !== 'drafts' && message.folder !== 'trash'
  const isArchivedOrTrash =
    message.folder === 'archive' ||
    message.folder === 'trash' ||
    message.folder === 'snoozed'

  const focusQuickReply = () => {
    if (!canReply) {
      onOpenFullReply(message, '')
      return
    }
    replyRef.current?.focus()
    replyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  const submitReply = () => {
    const trimmed = replyText.trim()
    if (!trimmed) return
    onQuickReply(message, trimmed)
    setReplyText('')
  }

  const handleReplyKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      submitReply()
    }
  }

  return (
    <section className="ml-reader-pane" aria-label="邮件阅读区">
      <div className="ml-reader-bar">
        <div className="ml-reader-bar__group">
          <Button
            size="sm"
            variant="ghost"
            className="ml-back-btn"
            leading={<ArrowLeftIcon size={15} />}
            onClick={onBack}
          >
            列表
          </Button>

          <Tooltip content="回复">
            <Button
              size="sm"
              variant="secondary"
              className="ml-action-btn"
              leading={<ReplyIcon size={14} />}
              onClick={focusQuickReply}
            >
              <span className="ml-btn-text">回复</span>
            </Button>
          </Tooltip>

          <Tooltip content="转发邮件">
            <Button
              size="sm"
              variant="ghost"
              className="ml-action-btn"
              leading={<ForwardIcon size={14} />}
              onClick={() => onForward(message)}
            >
              <span className="ml-btn-text">转发</span>
            </Button>
          </Tooltip>
        </div>

        <div className="ml-reader-bar__group">
          <Tooltip content={message.starred ? '取消星标' : '加星标'}>
            <Button
              size="icon"
              variant="ghost"
              aria-label={message.starred ? '取消星标' : '加星标'}
              aria-pressed={message.starred}
              className={message.starred ? 'ml-reader-star is-starred' : 'ml-reader-star'}
              onClick={() => onToggleStar(message.id)}
            >
              <StarToggleIcon size={16} filled={message.starred} />
            </Button>
          </Tooltip>

          {isArchivedOrTrash ? (
            <Tooltip content="移回收件箱">
              <Button
                size="icon"
                variant="ghost"
                aria-label="移回收件箱"
                onClick={() => onRestoreInbox(message.id)}
              >
                <RestoreInboxIcon size={16} />
              </Button>
            </Tooltip>
          ) : (
            <Tooltip content="归档">
              <Button
                size="icon"
                variant="ghost"
                aria-label="归档"
                onClick={() => onArchive(message.id)}
              >
                <ArchiveIcon size={16} />
              </Button>
            </Tooltip>
          )}

          <Tooltip content={message.unread ? '标为已读' : '标为未读'}>
            <Button
              size="icon"
              variant="ghost"
              aria-label={message.unread ? '标为已读' : '标为未读'}
              onClick={() => onToggleUnread(message.id)}
            >
              <MarkUnreadIcon size={16} />
            </Button>
          </Tooltip>

          <Tooltip content={message.folder === 'trash' ? '彻底删除' : '删除'}>
            <Button
              size="icon"
              variant="ghost"
              aria-label={message.folder === 'trash' ? '彻底删除' : '删除'}
              className="ml-reader-del"
              onClick={() => onDelete(message.id)}
            >
              <TrashIcon size={16} />
            </Button>
          </Tooltip>

          <DropdownMenu
            align="end"
            aria-label="更多邮件操作"
            items={moreMenuItems}
            trigger={
              <Button size="icon" variant="ghost" aria-label="更多操作">
                <MoreIcon size={16} />
              </Button>
            }
          />
        </div>
      </div>

      <div ref={scrollRef} className="ml-reader-scroll">
        <article className="ml-article">
          <header className="ml-article__head">
            <div className="ml-article__title-row">
              <h1 className="ml-article__subject">{message.subject}</h1>
              {message.folder !== 'inbox' && FOLDER_BADGE[message.folder] && (
                <Badge
                  size="sm"
                  variant={
                    message.folder === 'trash'
                      ? 'danger'
                      : message.folder === 'snoozed'
                        ? 'warning'
                        : 'default'
                  }
                >
                  {message.folder === 'snoozed' && message.snoozeUntil
                    ? `推迟至 ${message.snoozeUntil}`
                    : FOLDER_BADGE[message.folder]}
                </Badge>
              )}
            </div>

            {message.labels.length > 0 && (
              <div className="ml-article__tags">
                {message.labels.map((labelId) => {
                  const meta = LABEL_MAP.get(labelId)
                  if (!meta) return null
                  return (
                    <Tag
                      key={labelId}
                      size="sm"
                      icon={
                        <span
                          className={`ml-dot ${meta.dotClass}`}
                          aria-hidden="true"
                        />
                      }
                      onSelect={() => onSelectLabel(labelId)}
                      onClose={() => onToggleLabel(message.id, labelId)}
                      closeLabel={`移除「${meta.label}」标签`}
                    >
                      {meta.label}
                    </Tag>
                  )
                })}
              </div>
            )}

            {message.folder === 'drafts' && (
              <div className="ml-draft-banner">
                <span>这是一封尚未发送的草稿，可随时继续编辑并发送。</span>
                <Button
                  size="xs"
                  variant="subtle"
                  leading={<ComposeIcon size={12} />}
                  onClick={() => onEditDraft(message)}
                >
                  继续编辑
                </Button>
              </div>
            )}

            <div className="ml-sender">
              <Avatar
                name={message.sender.name}
                size="md"
                className={`ml-avatar ml-avatar--${message.sender.tone}`}
              />
              <div className="ml-sender__info">
                <div className="ml-sender__line">
                  <span className="ml-sender__name">{message.sender.name}</span>
                  {message.sender.role && (
                    <span className="ml-sender__role">{message.sender.role}</span>
                  )}
                  <span className="ml-sender__email">&lt;{message.sender.email}&gt;</span>
                </div>
                <div className="ml-sender__sub">
                  <span>收件人：{message.recipient}</span>
                  {message.cc && <span> · 抄送：{message.cc}</span>}
                </div>
              </div>
              <time className="ml-sender__time app-num">{message.fullTime}</time>
            </div>
          </header>

          <div className="ml-article__body">
            {message.body.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {message.attachments.length > 0 && (
            <section className="ml-attachments" aria-label="邮件附件">
              <div className="ml-attachments__title">
                附件（{message.attachments.length}）
              </div>
              <div className="ml-attachments__grid">
                {message.attachments.map((att) => (
                  <button
                    key={att.id}
                    type="button"
                    className="ml-attach-card vl-focusable"
                    onClick={() =>
                      toast.info(`已开始下载「${att.name}」(${att.size})`)
                    }
                  >
                    <span className={`ml-attach-card__icon ml-attach-card__icon--${att.kind}`}>
                      <FileDocIcon size={16} />
                    </span>
                    <span className="ml-attach-card__info">
                      <span className="ml-attach-card__name">{att.name}</span>
                      <span className="ml-attach-card__meta app-num">
                        {KIND_TAG[att.kind] ?? '文件'} · {att.size}
                      </span>
                    </span>
                    <span className="ml-attach-card__dl" aria-hidden="true">
                      <DownloadIcon size={14} />
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {message.replies && message.replies.length > 0 && (
            <div className="ml-thread">
              <Divider label={`后续回复 (${message.replies.length})`} />
              {message.replies.map((reply) => (
                <div key={reply.id} className="ml-reply-card">
                  <div className="ml-reply-card__head">
                    <Avatar
                      name={reply.sender.name}
                      size="sm"
                      className={`ml-avatar ml-avatar--${reply.sender.tone}`}
                    />
                    <span className="ml-reply-card__name">{reply.sender.name}</span>
                    <Badge size="sm" variant="accent">
                      我
                    </Badge>
                    <time className="ml-reply-card__time app-num">{reply.sentAt}</time>
                  </div>
                  <div className="ml-reply-card__body">
                    {reply.body.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </div>

      {canReply && (
        <div className="ml-reply-dock">
          <Textarea
            ref={replyRef}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            onKeyDown={handleReplyKeyDown}
            autoResize={{ minRows: 2, maxRows: 5 }}
            placeholder={`快速回复 ${message.sender.name}...`}
            aria-label={`回复 ${message.sender.name}`}
            className="ml-reply-dock__input"
          />
          <div className="ml-reply-dock__foot">
            <span className="ml-reply-dock__hint">⌘ / Ctrl + Enter 发送</span>
            <div className="ml-reply-dock__actions">
              <Button
                size="xs"
                variant="ghost"
                onClick={() => onOpenFullReply(message, replyText)}
              >
                展开编辑器
              </Button>
              <Button
                size="sm"
                variant="primary"
                disabled={replyText.trim().length === 0}
                leading={<SendIcon size={13} />}
                onClick={submitReply}
              >
                发送
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
