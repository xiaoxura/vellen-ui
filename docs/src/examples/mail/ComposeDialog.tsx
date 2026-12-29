import { useEffect, useId, useState } from 'react'
import { Button, Dialog, Field, Input, Tag, Textarea } from 'vellen-ui'
import { LABELS, QUICK_CONTACTS } from './data'
import { DraftIcon, SendIcon } from './icons'
import type { ComposeDraftState, LabelId } from './types'

interface ComposeDialogProps {
  open: boolean
  initial: ComposeDraftState | null
  onClose: () => void
  onSend: (payload: {
    draftId?: string
    to: string
    subject: string
    body: string
    labels: LabelId[]
  }) => void
  onSaveDraft: (payload: {
    draftId?: string
    to: string
    subject: string
    body: string
    labels: LabelId[]
  }) => void
}

const MODE_TITLES: Record<ComposeDraftState['mode'], string> = {
  new: '写新邮件',
  draft: '编辑草稿',
  forward: '转发邮件',
  reply: '回复邮件',
}

export function ComposeDialog({
  open,
  initial,
  onClose,
  onSend,
  onSaveDraft,
}: ComposeDialogProps) {
  const toId = useId()
  const subjectId = useId()
  const bodyId = useId()

  const [to, setTo] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [labels, setLabels] = useState<LabelId[]>([])
  const [errors, setErrors] = useState<{ to?: string; subject?: string }>({})

  useEffect(() => {
    if (!open) return
    setTo(initial?.to ?? '')
    setSubject(initial?.subject ?? '')
    setBody(initial?.body ?? '')
    setLabels(initial?.labels ?? [])
    setErrors({})
  }, [open, initial])

  const toggleLabel = (id: LabelId) => {
    setLabels((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const handleSend = () => {
    const nextErrors: { to?: string; subject?: string } = {}
    if (!to.trim()) nextErrors.to = '请填写收件人邮箱地址'
    if (!subject.trim()) nextErrors.subject = '请填写邮件主题'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    onSend({
      draftId: initial?.draftId,
      to: to.trim(),
      subject: subject.trim(),
      body: body.trim() || '（无正文内容）',
      labels,
    })
  }

  const handleSaveDraft = () => {
    onSaveDraft({
      draftId: initial?.draftId,
      to: to.trim() || '未填写收件人',
      subject: subject.trim() || '（无主题草稿）',
      body: body.trim() || '（尚未填写正文）',
      labels,
    })
  }

  const title = initial ? MODE_TITLES[initial.mode] : '写新邮件'

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={title}
      description="发送后的邮件会自动归入「已发送」，也可以先暂存到草稿箱。"
      footer={
        <div className="ml-compose-footer">
          <Button
            size="sm"
            variant="secondary"
            leading={<DraftIcon size={14} />}
            onClick={handleSaveDraft}
          >
            存草稿
          </Button>
          <div className="ml-compose-footer__right">
            <Button size="sm" variant="ghost" onClick={onClose}>
              取消
            </Button>
            <Button
              size="sm"
              variant="primary"
              leading={<SendIcon size={14} />}
              onClick={handleSend}
            >
              发送
            </Button>
          </div>
        </div>
      }
    >
      <div className="ml-compose-form">
        <Field label="收件人" htmlFor={toId} required error={errors.to}>
          <Input
            id={toId}
            value={to}
            error={Boolean(errors.to)}
            placeholder="例如：shenyan@hezhou.studio"
            onChange={(e) => {
              setTo(e.target.value)
              if (errors.to) setErrors((prev) => ({ ...prev, to: undefined }))
            }}
          />
          <div className="ml-compose-contacts" aria-label="常用联系人">
            {QUICK_CONTACTS.map((c) => (
              <button
                key={c.email}
                type="button"
                className="ml-contact-pill vl-focusable"
                onClick={() => {
                  setTo(c.email)
                  if (errors.to) setErrors((prev) => ({ ...prev, to: undefined }))
                }}
              >
                {c.name}
              </button>
            ))}
          </div>
        </Field>

        <Field label="主题" htmlFor={subjectId} required error={errors.subject}>
          <Input
            id={subjectId}
            value={subject}
            error={Boolean(errors.subject)}
            placeholder="输入邮件主题"
            onChange={(e) => {
              setSubject(e.target.value)
              if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }))
            }}
          />
        </Field>

        <Field label="标签" hint="可选">
          <div className="ml-compose-labels">
            {LABELS.map((item) => (
              <Tag
                key={item.id}
                size="sm"
                selected={labels.includes(item.id)}
                icon={<span className={`ml-dot ${item.dotClass}`} aria-hidden="true" />}
                onSelect={() => toggleLabel(item.id)}
              >
                {item.label}
              </Tag>
            ))}
          </div>
        </Field>

        <Field label="正文" htmlFor={bodyId}>
          <Textarea
            id={bodyId}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            autoResize={{ minRows: 7, maxRows: 12 }}
            showCount
            maxLength={2000}
            placeholder="写下你的内容..."
          />
        </Field>
      </div>
    </Dialog>
  )
}
