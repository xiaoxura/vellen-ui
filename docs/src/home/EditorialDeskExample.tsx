import { useState } from 'react'
import {
  Accordion,
  Badge,
  Button,
  Combobox,
  ContextMenu,
  DatePicker,
  DescriptionList,
  Field,
  Input,
  Popover,
  Slider,
  SlidingNav,
  toast,
  useVellen,
  type BuiltinThemeId,
  type ButtonStatus,
} from 'vellen-ui'

interface ChapterContent {
  id: string
  num: string
  title: string
  epigraph: string
  body: string[]
  codeNote: string
}

const CHAPTERS: readonly ChapterContent[] = [
  {
    id: 'ch-1',
    num: '01',
    title: '纸面与屏幕的柔和明度',
    epigraph: '「舒适的层次不必依赖密集的灰线，微灰纸底与白卡本身就能自然分区。」',
    body: [
      '把纯黑文字直接放在刺眼的冷白背景上，或是用深灰框线切碎每一块表单区域，短时间看似乎醒目，久读却容易产生视觉疲劳。',
      '通过微灰画布、亮白舞台、纯白卡片与浅灰输入凹槽四级柔和明度，界面就像叠放在桌面上的纸页一样清晰安静。',
    ],
    codeNote: '--vl-fill: color-mix(in srgb, var(--vl-text) 5.5%, var(--vl-bg));',
  },
  {
    id: 'ch-2',
    num: '02',
    title: '三套字体的自然分工',
    epigraph: '「无衬线负责日常交互，衬线留给长文标题，等宽专心对齐数字与代码。」',
    body: [
      '如果在动态刷新的金额、进度百分比或版本号上使用普通比例字体，数字变化时往往会引起左右轻微晃动。',
      '将界面字体、衬线字体与等宽代码字体分开管理后，长文阅读与数据展示可以在同一套主题下和谐共处。',
    ],
    codeNote: '--vl-font-serif: "Newsreader", "Source Serif 4", "Noto Serif SC", serif;',
  },
  {
    id: 'ch-3',
    num: '03',
    title: '恰到好处的弹簧过渡',
    epigraph: '「动效只用来交代位置变化，并在用户开启减弱动效时立刻安静退场。」',
    body: [
      '利用原生 CSS linear() 曲线，滑块与开关无需额外脚本即可呈现轻盈自然的回弹手感。',
      '所有过渡时长统一乘以 --vl-ms 倍率，当系统开启减少动态效果时，界面会立即切换为无动画切换。',
    ],
    codeNote: 'transition: transform calc(420ms * var(--vl-ms)) var(--vl-spring);',
  },
]

const PAPER_STOCKS: ReadonlyArray<{ id: BuiltinThemeId; label: string }> = [
  { id: 'yinshua', label: '印刷米纸' },
  { id: 'caogao', label: '草稿暖白' },
  { id: 'nuanzhi', label: '陶土暖纸' },
  { id: 'wenji', label: '夜间文集' },
]

export function EditorialDeskExample() {
  const { theme, setTheme } = useVellen()
  const [chapterId, setChapterId] = useState('ch-1')
  const [fontSize, setFontSize] = useState(15.5)
  const [lineHeight, setLineHeight] = useState(1.78)
  const [proofMark, setProofMark] = useState<'已定稿' | '校对中' | '待补充'>('已定稿')
  const [notes, setNotes] = useState<string[]>([
    '米纸主题下次级文字对比度已核对通过。',
  ])
  const [draftNote, setDraftNote] = useState('')
  const [issueDate, setIssueDate] = useState('2026-12-30')
  const [keywords, setKeywords] = useState<string[]>(['typography', 'color-mix', 'a11y'])
  const [stampStatus, setStampStatus] = useState<ButtonStatus>('idle')

  const activeChapter = CHAPTERS.find((c) => c.id === chapterId) ?? CHAPTERS[0]

  const stampProof = () => {
    if (stampStatus !== 'idle') return
    setStampStatus('loading')
    window.setTimeout(() => {
      setStampStatus('success')
      toast.success(`已确认《${activeChapter.title}》稿件`)
      window.setTimeout(() => setStampStatus('idle'), 1600)
    }, 650)
  }

  return (
    <div className="ex-frame">
      <div className="ex-topbar">
        <div className="u-row" style={{ gap: 8 }}>
          <strong style={{ fontSize: 14.5 }}>排版阅读室</strong>
          <div className="u-row" style={{ gap: 6, marginLeft: 6 }}>
            {PAPER_STOCKS.map((stock) => (
              <Button
                key={stock.id}
                size="xs"
                pill
                variant={theme === stock.id ? 'primary' : 'secondary'}
                onClick={() => setTheme(stock.id)}
              >
                {stock.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="u-row" style={{ gap: 16, maxWidth: '100%' }}>
          <div className="u-row" style={{ gap: 8, width: 164, maxWidth: '100%' }}>
            <span className="vl-mono u-muted" style={{ fontSize: 11.5, whiteSpace: 'nowrap' }}>
              字号 {fontSize.toFixed(1)}
            </span>
            <Slider
              min={14}
              max={19}
              step={0.5}
              value={fontSize}
              onChange={setFontSize}
              aria-label="正文字号"
            />
          </div>
          <div className="u-row" style={{ gap: 8, width: 164, maxWidth: '100%' }}>
            <span className="vl-mono u-muted" style={{ fontSize: 11.5, whiteSpace: 'nowrap' }}>
              行高 {lineHeight.toFixed(2)}
            </span>
            <Slider
              min={1.5}
              max={2.05}
              step={0.05}
              value={lineHeight}
              onChange={setLineHeight}
              aria-label="段落行高"
            />
          </div>
        </div>
      </div>

      <div className="editorial-grid">
        <aside className="ex-sidebar" style={{ borderRight: 0 }} aria-label="章节目录">
          <div className="u-stack">
            <span className="u-label">章节</span>
            <SlidingNav className="u-stack-sm" style={{ gap: 3 }} aria-label="章节切换">
              {CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  className="ex-nav-btn vl-focusable"
                  aria-current={ch.id === activeChapter.id ? 'page' : undefined}
                  onClick={() => setChapterId(ch.id)}
                >
                  <span>
                    <span className="vl-mono u-muted" style={{ marginRight: 6, fontSize: 11.5 }}>
                      {ch.num}
                    </span>
                    {ch.title}
                  </span>
                </button>
              ))}
            </SlidingNav>
          </div>

          <Accordion
            variant="plain"
            defaultOpenIds={['notes']}
            items={[
              {
                id: 'notes',
                title: `页边批注 (${notes.length})`,
                content: (
                  <div className="u-stack-sm" style={{ fontSize: 12.5 }}>
                    {notes.map((m, idx) => (
                      <div key={idx} className="u-muted">
                        • {m}
                      </div>
                    ))}
                  </div>
                ),
              },
            ]}
          />
        </aside>

        <div className="editorial-sheet-wrap">
          <ContextMenu
            items={[
              { kind: 'label', label: '稿件状态（右键切换）' },
              {
                id: 'm-ok',
                label: '标记为「已定稿」',
                shortcut: '⌘1',
                onSelect: () => {
                  setProofMark('已定稿')
                  toast.success('已标记为已定稿')
                },
              },
              {
                id: 'm-red',
                label: '标记为「校对中」',
                shortcut: '⌘2',
                onSelect: () => {
                  setProofMark('校对中')
                  toast.info('已切换为校对中')
                },
              },
              { kind: 'separator' },
              {
                id: 'm-warn',
                label: '标记为「待补充」',
                danger: true,
                onSelect: () => {
                  setProofMark('待补充')
                  toast.warning('已标记为待补充')
                },
              },
            ]}
          >
            <article className="editorial-sheet">
              <div className="u-between">
                <span className="vl-mono u-muted" style={{ fontSize: 12 }}>
                  ISSUE 04 · CHAPTER {activeChapter.num}
                </span>
                <div className="u-row" style={{ gap: 6 }}>
                  <Badge
                    size="sm"
                    variant={
                      proofMark === '已定稿'
                        ? 'verified'
                        : proofMark === '校对中'
                          ? 'accent'
                          : 'warning'
                    }
                  >
                    {proofMark}
                  </Badge>
                  <span className="u-muted" style={{ fontSize: 11.5 }}>
                    右键可切换状态
                  </span>
                </div>
              </div>

              <h2
                className="vl-serif"
                style={{
                  margin: 0,
                  fontSize: 'clamp(22px, 2.4vw, 28px)',
                  fontWeight: 600,
                  lineHeight: 1.32,
                }}
              >
                {activeChapter.title}
              </h2>

              <blockquote className="editorial-quote">{activeChapter.epigraph}</blockquote>

              <div
                className="u-stack"
                style={{
                  fontSize,
                  lineHeight,
                  color: 'var(--vl-text)',
                }}
              >
                {activeChapter.body.map((para, idx) => (
                  <p key={idx} style={{ margin: 0 }}>
                    {para}
                  </p>
                ))}
              </div>

              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--vl-radius-control)',
                  backgroundColor: 'var(--vl-fill)',
                  overflowX: 'auto',
                }}
              >
                <code className="vl-mono" style={{ fontSize: 12 }}>
                  {activeChapter.codeNote}
                </code>
              </div>

              <div className="u-between" style={{ paddingTop: 4 }}>
                <span className="u-muted">拖动顶部滑块可实时预览正文字号与行高</span>

                <Popover
                  align="end"
                  width={280}
                  trigger={
                    <Button size="xs" variant="secondary" pill>
                      + 添加批注
                    </Button>
                  }
                >
                  {({ close }) => (
                    <div className="u-stack">
                      <Field label="批注内容" htmlFor="ed-note-input">
                        <Input
                          id="ed-note-input"
                          size="sm"
                          value={draftNote}
                          onChange={(e) => setDraftNote(e.target.value)}
                          placeholder="输入修订意见…"
                        />
                      </Field>
                      <Button
                        size="xs"
                        variant="primary"
                        onClick={() => {
                          const clean = draftNote.trim()
                          if (!clean) return
                          setNotes((prev) => [...prev, clean])
                          setDraftNote('')
                          toast.success('已添加页边批注')
                          close()
                        }}
                      >
                        保存批注
                      </Button>
                    </div>
                  )}
                </Popover>
              </div>
            </article>
          </ContextMenu>
        </div>

        <aside className="ex-content" aria-label="稿件属性">
          <span className="u-label">稿件信息</span>

          <Field label="计划发布日期" htmlFor="ed-issue-date">
            <DatePicker id="ed-issue-date" size="sm" value={issueDate} onChange={setIssueDate} />
          </Field>

          <Field label="关联标签" htmlFor="ed-topics">
            <Combobox
              id="ed-topics"
              size="sm"
              multiple
              maxTagCount={2}
              value={keywords}
              onValueChange={(v) => setKeywords(v as string[])}
              options={[
                { value: 'typography', label: '字体排版' },
                { value: 'color-mix', label: '主题配色' },
                { value: 'a11y', label: '对比度' },
                { value: 'spring', label: '过渡动画' },
              ]}
            />
          </Field>

          <DescriptionList
            columns={1}
            items={[
              { label: '当前纸张', value: <code className="vl-mono">{theme}</code> },
              { label: '字号 / 行高', value: `${fontSize.toFixed(1)}px / ${lineHeight.toFixed(2)}` },
              { label: '稿件状态', value: proofMark },
            ]}
          />

          <Button
            block
            variant="primary"
            status={stampStatus}
            statusText={stampStatus === 'loading' ? '正在保存…' : '已确认定稿'}
            onClick={stampProof}
          >
            确认本节定稿
          </Button>
        </aside>
      </div>
    </div>
  )
}
