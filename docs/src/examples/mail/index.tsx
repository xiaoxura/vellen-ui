import { useCallback, useMemo, useState } from 'react'
import { confirm, toast } from 'vellen-ui'
import { ComposeDialog } from './ComposeDialog'
import { CURRENT_USER, FOLDERS, INITIAL_MESSAGES, LABELS } from './data'
import { MailList } from './MailList'
import { Reader } from './Reader'
import { Sidebar } from './Sidebar'
import type {
  ComposeDraftState,
  FolderId,
  LabelId,
  MailFilter,
  MailMessage,
  StoredFolder,
} from './types'

function formatNow() {
  return {
    relativeTime: '刚刚',
    fullTime: '2026年12月29日 星期二 刚刚',
  }
}

function makeSnippet(text: string): string {
  const oneLine = text.replace(/\s+/g, ' ').trim()
  return oneLine.length > 72 ? `${oneLine.slice(0, 72)}…` : oneLine
}

export function MailApp() {
  const [messages, setMessages] = useState<MailMessage[]>(INITIAL_MESSAGES)
  const [activeFolder, setActiveFolder] = useState<FolderId>('inbox')
  const [activeLabel, setActiveLabel] = useState<LabelId | null>(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<MailFilter>('all')
  const [selectedId, setSelectedId] = useState<string | null>(INITIAL_MESSAGES[0]?.id ?? null)
  const [narrowPane, setNarrowPane] = useState<'list' | 'reader'>('list')
  const [composeState, setComposeState] = useState<ComposeDraftState | null>(null)

  const folderCounts = useMemo<Record<FolderId, number>>(() => {
    const counts: Record<FolderId, number> = {
      inbox: 0,
      starred: 0,
      sent: 0,
      drafts: 0,
      snoozed: 0,
      archive: 0,
      trash: 0,
    }
    for (const m of messages) {
      if (m.folder === 'inbox' && m.unread) counts.inbox += 1
      if (m.folder === 'sent') counts.sent += 1
      if (m.folder === 'drafts') counts.drafts += 1
      if (m.folder === 'snoozed') counts.snoozed += 1
      if (m.folder === 'archive') counts.archive += 1
      if (m.folder === 'trash') counts.trash += 1
      if (m.starred && m.folder !== 'trash') counts.starred += 1
    }
    return counts
  }, [messages])

  const labelCounts = useMemo<Record<LabelId, number>>(() => {
    const counts: Record<LabelId, number> = {
      work: 0,
      family: 0,
      billing: 0,
      travel: 0,
    }
    for (const m of messages) {
      if (m.folder === 'trash') continue
      for (const lbl of m.labels) {
        counts[lbl] += 1
      }
    }
    return counts
  }, [messages])

  const viewBaseMessages = useMemo(() => {
    if (activeLabel) {
      return messages.filter((m) => m.folder !== 'trash' && m.labels.includes(activeLabel))
    }
    if (activeFolder === 'starred') {
      return messages.filter((m) => m.starred && m.folder !== 'trash')
    }
    return messages.filter((m) => m.folder === activeFolder)
  }, [messages, activeFolder, activeLabel])

  const unreadInView = useMemo(
    () => viewBaseMessages.filter((m) => m.unread).length,
    [viewBaseMessages],
  )

  const visibleMessages = useMemo(() => {
    const q = search.trim().toLowerCase()
    return viewBaseMessages.filter((m) => {
      if (filter === 'unread' && !m.unread) return false
      if (!q) return true
      const haystack = [
        m.sender.name,
        m.sender.email,
        m.recipient,
        m.subject,
        m.snippet,
        m.body.join(' '),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [viewBaseMessages, filter, search])

  const viewTitle = useMemo(() => {
    if (activeLabel) {
      return LABELS.find((l) => l.id === activeLabel)?.label ?? '标签'
    }
    return FOLDERS.find((f) => f.id === activeFolder)?.label ?? '收件箱'
  }, [activeFolder, activeLabel])

  const selectedMessage = useMemo(
    () => messages.find((m) => m.id === selectedId) ?? null,
    [messages, selectedId],
  )

  const pickFallbackSelection = useCallback(
    (removingId: string) => {
      const idx = visibleMessages.findIndex((m) => m.id === removingId)
      if (idx < 0) return
      const next = visibleMessages[idx + 1] ?? visibleMessages[idx - 1] ?? null
      setSelectedId(next?.id ?? null)
      if (!next) setNarrowPane('list')
    },
    [visibleMessages],
  )

  const handleSelectFolder = useCallback(
    (folder: FolderId) => {
      setActiveFolder(folder)
      setActiveLabel(null)
      setFilter('all')
      setNarrowPane('list')

      const nextList =
        folder === 'starred'
          ? messages.filter((m) => m.starred && m.folder !== 'trash')
          : messages.filter((m) => m.folder === folder)
      setSelectedId(nextList[0]?.id ?? null)
    },
    [messages],
  )

  const handleSelectLabel = useCallback(
    (label: LabelId) => {
      setActiveLabel(label)
      setFilter('all')
      setNarrowPane('list')

      const nextList = messages.filter(
        (m) => m.folder !== 'trash' && m.labels.includes(label),
      )
      setSelectedId(nextList[0]?.id ?? null)
    },
    [messages],
  )

  const handleSelectMessage = useCallback((id: string) => {
    setSelectedId(id)
    setNarrowPane('reader')
    setMessages((prev) =>
      prev.map((m) => (m.id === id && m.unread ? { ...m, unread: false } : m)),
    )
  }, [])

  const handleToggleStar = useCallback((id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, starred: !m.starred } : m)),
    )
  }, [])

  const handleToggleUnread = useCallback((id: string) => {
    setMessages((prev) => {
      const target = prev.find((m) => m.id === id)
      if (!target) return prev
      const nextUnread = !target.unread
      toast.info(nextUnread ? '已标记为未读' : '已标记为已读')
      return prev.map((m) => (m.id === id ? { ...m, unread: nextUnread } : m))
    })
  }, [])

  const handleMarkAllRead = useCallback(() => {
    const ids = new Set(viewBaseMessages.filter((m) => m.unread).map((m) => m.id))
    if (ids.size === 0) return
    setMessages((prev) =>
      prev.map((m) => (ids.has(m.id) ? { ...m, unread: false } : m)),
    )
    toast.success(`已将 ${ids.size} 封邮件标为已读`)
  }, [viewBaseMessages])

  const moveMessageWithUndo = useCallback(
    (
      id: string,
      targetFolder: StoredFolder,
      toastText: string,
      extra?: Partial<MailMessage>,
    ) => {
      const current = messages.find((m) => m.id === id)
      if (!current) return
      const prevFolder = current.folder
      const prevSnooze = current.snoozeUntil

      setMessages((prev) =>
        prev.map((m) =>
          m.id === id
            ? { ...m, folder: targetFolder, snoozeUntil: undefined, ...extra }
            : m,
        ),
      )
      pickFallbackSelection(id)

      toast.info(toastText, {
        duration: 4500,
        action: {
          label: '撤销',
          onClick: () => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === id
                  ? { ...m, folder: prevFolder, snoozeUntil: prevSnooze }
                  : m,
              ),
            )
            setSelectedId(id)
          },
        },
      })
    },
    [messages, pickFallbackSelection],
  )

  const handleArchive = useCallback(
    (id: string) => {
      moveMessageWithUndo(id, 'archive', '邮件已归档')
    },
    [moveMessageWithUndo],
  )

  const handleRestoreInbox = useCallback(
    (id: string) => {
      moveMessageWithUndo(id, 'inbox', '已恢复到收件箱')
    },
    [moveMessageWithUndo],
  )

  const handleSnooze = useCallback(
    (id: string) => {
      moveMessageWithUndo(id, 'snoozed', '已移至稍后处理', {
        snoozeUntil: '明天 09:00',
      })
    },
    [moveMessageWithUndo],
  )

  const handleDelete = useCallback(
    async (id: string) => {
      const target = messages.find((m) => m.id === id)
      if (!target) return
      const isInTrash = target.folder === 'trash'

      const ok = await confirm({
        title: isInTrash ? '彻底删除这封邮件？' : '删除这封邮件？',
        description: isInTrash
          ? `「${target.subject}」将被永久移除，无法撤销。`
          : `「${target.subject}」将移至垃圾箱，你也可以立即撤销。`,
        confirmText: isInTrash ? '彻底删除' : '移至垃圾箱',
        cancelText: '取消',
        danger: true,
      })
      if (!ok) return

      if (isInTrash) {
        setMessages((prev) => prev.filter((m) => m.id !== id))
        pickFallbackSelection(id)
        toast.success('邮件已彻底删除')
      } else {
        moveMessageWithUndo(id, 'trash', '已移至垃圾箱')
      }
    },
    [messages, moveMessageWithUndo, pickFallbackSelection],
  )

  const handleEmptyTrash = useCallback(async () => {
    const trashCount = messages.filter((m) => m.folder === 'trash').length
    if (trashCount === 0) return
    const ok = await confirm({
      title: `清空垃圾箱（${trashCount} 封）？`,
      description: '垃圾箱内的所有邮件将被永久删除，无法恢复。',
      confirmText: '确认清空',
      cancelText: '取消',
      danger: true,
    })
    if (!ok) return
    setMessages((prev) => prev.filter((m) => m.folder !== 'trash'))
    setSelectedId(null)
    setNarrowPane('list')
    toast.success('垃圾箱已清空')
  }, [messages])

  const handleToggleLabel = useCallback((id: string, label: LabelId) => {
    const meta = LABELS.find((l) => l.id === label)
    setMessages((prev) => {
      const target = prev.find((m) => m.id === id)
      if (!target) return prev
      const has = target.labels.includes(label)
      toast.info(has ? `已移除标签「${meta?.label ?? label}」` : `已添加标签「${meta?.label ?? label}」`)
      return prev.map((m) =>
        m.id === id
          ? {
              ...m,
              labels: has
                ? m.labels.filter((l) => l !== label)
                : [...m.labels, label],
            }
          : m,
      )
    })
  }, [])

  const openNewCompose = useCallback(() => {
    setComposeState({
      mode: 'new',
      to: '',
      subject: '',
      body: '',
      labels: [],
    })
  }, [])

  const handleForward = useCallback((msg: MailMessage) => {
    const quoted = [
      '',
      '---------- 转发的邮件 ----------',
      `发件人：${msg.sender.name} <${msg.sender.email}>`,
      `时间：${msg.fullTime}`,
      `主题：${msg.subject}`,
      '',
      ...msg.body,
    ].join('\n')
    setComposeState({
      mode: 'forward',
      to: '',
      subject: msg.subject.startsWith('Fwd:') ? msg.subject : `Fwd: ${msg.subject}`,
      body: quoted,
      labels: msg.labels,
    })
  }, [])

  const handleEditDraft = useCallback((msg: MailMessage) => {
    setComposeState({
      mode: 'draft',
      draftId: msg.id,
      to: msg.recipient === '未填写收件人' ? '' : msg.recipient,
      subject: msg.subject.replace(/（草稿）$/, ''),
      body: msg.body.join('\n\n'),
      labels: msg.labels,
    })
  }, [])

  const handleOpenFullReply = useCallback((msg: MailMessage, initialText: string) => {
    setComposeState({
      mode: 'reply',
      to: msg.sender.email,
      subject: msg.subject.startsWith('Re:') ? msg.subject : `Re: ${msg.subject}`,
      body: initialText,
      labels: msg.labels,
    })
  }, [])

  const handleQuickReply = useCallback((msg: MailMessage, bodyText: string) => {
    const lines = bodyText
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean)
    const now = formatNow()
    const replyId = `r-${Date.now()}`
    const sentId = `m-sent-${Date.now()}`

    const sentCopy: MailMessage = {
      id: sentId,
      folder: 'sent',
      sender: CURRENT_USER,
      recipient: msg.sender.email,
      subject: msg.subject.startsWith('Re:') ? msg.subject : `Re: ${msg.subject}`,
      snippet: makeSnippet(bodyText),
      body: lines,
      relativeTime: now.relativeTime,
      fullTime: now.fullTime,
      unread: false,
      starred: false,
      labels: msg.labels,
      attachments: [],
    }

    setMessages((prev) => [
      sentCopy,
      ...prev.map((m) =>
        m.id === msg.id
          ? {
              ...m,
              unread: false,
              replies: [
                ...(m.replies ?? []),
                {
                  id: replyId,
                  sender: CURRENT_USER,
                  sentAt: '刚刚',
                  body: lines,
                },
              ],
            }
          : m,
      ),
    ])
    toast.success(`已回复 ${msg.sender.name}`)
  }, [])

  const handleComposeSend = useCallback(
    (payload: {
      draftId?: string
      to: string
      subject: string
      body: string
      labels: LabelId[]
    }) => {
      const now = formatNow()
      const lines = payload.body
        .split(/\n+/)
        .map((s) => s.trim())
        .filter(Boolean)

      const newMsg: MailMessage = {
        id: `m-sent-${Date.now()}`,
        folder: 'sent',
        sender: CURRENT_USER,
        recipient: payload.to,
        subject: payload.subject,
        snippet: makeSnippet(payload.body),
        body: lines.length > 0 ? lines : [payload.body],
        relativeTime: now.relativeTime,
        fullTime: now.fullTime,
        unread: false,
        starred: false,
        labels: payload.labels,
        attachments: [],
      }

      setMessages((prev) => [
        newMsg,
        ...(payload.draftId ? prev.filter((m) => m.id !== payload.draftId) : prev),
      ])
      if (payload.draftId && selectedId === payload.draftId) {
        setSelectedId(newMsg.id)
      }
      setComposeState(null)
      toast.success('邮件已发送')
    },
    [selectedId],
  )

  const handleComposeSaveDraft = useCallback(
    (payload: {
      draftId?: string
      to: string
      subject: string
      body: string
      labels: LabelId[]
    }) => {
      const now = formatNow()
      const lines = payload.body
        .split(/\n+/)
        .map((s) => s.trim())
        .filter(Boolean)

      const draftMsg: MailMessage = {
        id: payload.draftId ?? `m-draft-${Date.now()}`,
        folder: 'drafts',
        sender: CURRENT_USER,
        recipient: payload.to,
        subject: payload.subject,
        snippet: makeSnippet(payload.body),
        body: lines.length > 0 ? lines : [payload.body],
        relativeTime: now.relativeTime,
        fullTime: now.fullTime,
        unread: false,
        starred: false,
        labels: payload.labels,
        attachments: [],
      }

      setMessages((prev) => [
        draftMsg,
        ...prev.filter((m) => m.id !== draftMsg.id),
      ])
      setComposeState(null)
      toast.info('已保存到草稿箱')
    },
    [],
  )

  return (
    <div className="app-shell ml-shell">
      <Sidebar
        activeFolder={activeFolder}
        activeLabel={activeLabel}
        folderCounts={folderCounts}
        labelCounts={labelCounts}
        onSelectFolder={handleSelectFolder}
        onSelectLabel={handleSelectLabel}
        onCompose={openNewCompose}
      />

      <div className="app-main ml-main">
        <div className="ml-split" data-pane={narrowPane}>
          <MailList
            title={viewTitle}
            activeFolder={activeFolder}
            activeLabel={activeLabel}
            messages={visibleMessages}
            totalInView={viewBaseMessages.length}
            unreadInView={unreadInView}
            selectedId={selectedId}
            search={search}
            filter={filter}
            onSearchChange={setSearch}
            onFilterChange={setFilter}
            onSelectMessage={handleSelectMessage}
            onToggleStar={handleToggleStar}
            onMarkAllRead={handleMarkAllRead}
            onEmptyTrash={handleEmptyTrash}
            onCompose={openNewCompose}
          />

          <Reader
            message={selectedMessage}
            onBack={() => setNarrowPane('list')}
            onToggleStar={handleToggleStar}
            onToggleUnread={handleToggleUnread}
            onArchive={handleArchive}
            onRestoreInbox={handleRestoreInbox}
            onSnooze={handleSnooze}
            onDelete={handleDelete}
            onToggleLabel={handleToggleLabel}
            onSelectLabel={handleSelectLabel}
            onForward={handleForward}
            onEditDraft={handleEditDraft}
            onQuickReply={handleQuickReply}
            onOpenFullReply={handleOpenFullReply}
            onCompose={openNewCompose}
          />
        </div>
      </div>

      <ComposeDialog
        open={composeState !== null}
        initial={composeState}
        onClose={() => setComposeState(null)}
        onSend={handleComposeSend}
        onSaveDraft={handleComposeSaveDraft}
      />
    </div>
  )
}
