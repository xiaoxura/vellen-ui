import { useState } from 'react'
import {
  Accordion,
  Badge,
  Button,
  Combobox,
  ContextMenu,
  DatePicker,
  DescriptionList,
  Divider,
  Field,
  Input,
  Popover,
  Slider,
  SlidingNav,
  useVellen,
  type BuiltinThemeId,
  type ButtonStatus,
  toast,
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
    num: '§ 01',
    title: '纸面与屏幕的光度秩序',
    epigraph: '「高对比不必刺目，克制亦能锋利——关键在于墨色与纸底的微妙配比。」',
    body: [
      '传统组件库常将纯黑文字直接砸在冷白发光背板上，或在暗色模式中滥用高饱和霓虹描边，短时间浏览看似抢眼，连续工作两小时便令视觉迅速疲劳。',
      '在 vellen-ui 的纸墨体系中，我们将浅色次级文本校准至 72% 与 62% 墨色混合（12 套浅色主题实测最低对比度 >= 4.63:1），并为卡片赋予仅 3% 不透明度的微物理纸张投影，让层级像书页叠放在亚麻桌面上一样自然可辨。',
    ],
    codeNote: '--vl-text-subtle: color-mix(in srgb, var(--vl-text) 62%, var(--vl-bg)); /* WCAG AA >= 4.63:1 */',
  },
  {
    id: 'ch-2',
    num: '§ 02',
    title: '三层字体的声部分工',
    epigraph: '「让无衬线承担效率，让衬线承载呼吸，把等宽留给精密的工程刻度。」',
    body: [
      '当界面把代码等宽字体强行套用在所有中文段落上时，汉字与西文标点的字距节奏会被迫拉散；反之，若在版本号、SHA-256 哈希与动态计数器上使用比例字体，数字跳动又会引发恼人的水平抖动。',
      '解耦 --vl-font-ui、--vl-font-serif 与 --vl-font-code 三套声部后，技术文档站与后台工具终于能在同一套设计令牌下兼得出版级阅读感与仪表级读数精度。',
    ],
    codeNote: '--vl-font-serif: "Newsreader", "Source Serif 4", "Noto Serif SC", serif;',
  },
  {
    id: 'ch-3',
    num: '§ 03',
    title: '物理弹簧与无障碍静默契约',
    epigraph: '「动效存在的唯一理由是交代空间因果，并在用户需要安静时瞬间退场。」',
    body: [
      '借助现代 CSS linear() 多点采样曲线，我们无需引入数十 KB 的 JavaScript 弹簧运行时，就能为滑块导航与拨杆赋予 ~3% 的真实物理惯性过冲。',
      '更重要的是，全库每一处过渡时长都严格乘以 var(--vl-ms) 倍率——当前庭敏感用户开启系统减弱动效偏好时，所有位移与旋转即刻归零静默。',
    ],
    codeNote: 'transition: transform calc(420ms * var(--vl-ms)) var(--vl-spring);',
  },
]

const PAPER_STOCKS: ReadonlyArray<{ id: BuiltinThemeId; label: string }> = [
  { id: 'yinshua', label: '印刷米纸' },
  { id: 'caogao', label: '手稿暖白' },
  { id: 'nuanzhi', label: '陶土期刊' },
  { id: 'wenji', label: '夜间文集' },
]

export function EditorialDeskExample() {
  const { theme, setTheme } = useVellen()
  const [chapterId, setChapterId] = useState('ch-1')
  const [fontSize, setFontSize] = useState(15.5)
  const [lineHeight, setLineHeight] = useState(1.78)
  const [proofMark, setProofMark] = useState<'一校定稿' | '二校核红' | '待补注'>('一校定稿')
  const [marginalia, setMarginalia] = useState<string[]>([
    '第 2 段：已实测『印刷』米纸底色下次级文字对比度达 4.72:1。',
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
      toast.success(`已签署《${activeChapter.title}》付印清样`)
      window.setTimeout(() => setStampStatus('idle'), 1800)
    }, 700)
  }

  return (
    <div className="ex-frame">
      {/* —— Top Paper Stock & Typography Tuner Bar —— */}
      <div className="ex-topbar">
        <div className="u-row" style={{ gap: 8 }}>
          <strong style={{ fontSize: 14 }}>《界面排印与工程备忘》清样校对室</strong>
          <Divider orientation="vertical" style={{ height: 14 }} />
          <span className="u-muted">纸张基底：</span>
          {PAPER_STOCKS.map((stock) => (
            <Button
              key={stock.id}
              size="xs"
              variant={theme === stock.id ? 'primary' : 'outline'}
              onClick={() => setTheme(stock.id)}
            >
              {stock.label}
            </Button>
          ))}
        </div>

        <div className="u-row" style={{ gap: 14, maxWidth: '100%' }}>
          <div className="u-row" style={{ gap: 8, width: 170, maxWidth: '100%' }}>
            <span className="vl-mono u-muted" style={{ fontSize: 11.5, whiteSpace: 'nowrap' }}>
              字号 {fontSize.toFixed(1)}
            </span>
            <Slider
              min={14}
              max={19}
              step={0.5}
              value={fontSize}
              onChange={setFontSize}
              aria-label="校样正文字号"
            />
          </div>
          <div className="u-row" style={{ gap: 8, width: 170, maxWidth: '100%' }}>
            <span className="vl-mono u-muted" style={{ fontSize: 11.5, whiteSpace: 'nowrap' }}>
              行高 {lineHeight.toFixed(2)}
            </span>
            <Slider
              min={1.5}
              max={2.05}
              step={0.05}
              value={lineHeight}
              onChange={setLineHeight}
              aria-label="校样段落行高"
            />
          </div>
        </div>
      </div>

      {/* —— 3-Column Editorial Galley Workbench —— */}
      <div className="editorial-grid">
        {/* Left: Chapter Outline & Marginalia */}
        <aside className="ex-sidebar" style={{ borderRight: 0 }} aria-label="刊期章节大纲">
          <div className="u-stack">
            <span className="u-label">卷宗目录（SlidingNav）</span>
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
                    <span className="vl-mono" style={{ marginRight: 6, fontSize: 11.5 }}>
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
                title: `页边校勘记 (${marginalia.length})`,
                content: (
                  <div className="u-stack-sm" style={{ fontSize: 12.5 }}>
                    {marginalia.map((m, idx) => (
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

        {/* Center: Galley Proof Sheet with Right-Click ContextMenu */}
        <div className="editorial-sheet-wrap">
          <ContextMenu
            items={[
              { kind: 'label', label: '清样校对印记（右键菜单）' },
              {
                id: 'm-ok',
                label: '盖印「一校定稿」',
                shortcut: '⌘1',
                onSelect: () => {
                  setProofMark('一校定稿')
                  toast.success('已加盖一校定稿签')
                },
              },
              {
                id: 'm-red',
                label: '切换为「二校核红」',
                shortcut: '⌘2',
                onSelect: () => {
                  setProofMark('二校核红')
                  toast.info('已切换为二校核红状态')
                },
              },
              { kind: 'separator' },
              {
                id: 'm-warn',
                label: '标记为「待补注考据」',
                danger: true,
                onSelect: () => {
                  setProofMark('待补注')
                  toast.warning('已标记为待补注状态')
                },
              },
            ]}
          >
            <article className="editorial-sheet">
              <div className="u-between">
                <span className="vl-mono u-muted" style={{ fontSize: 12 }}>
                  FOLIO 2026 · VOL. IV · {activeChapter.num}
                </span>
                <div className="u-row" style={{ gap: 6 }}>
                  <Badge
                    size="sm"
                    variant={
                      proofMark === '一校定稿'
                        ? 'verified'
                        : proofMark === '二校核红'
                          ? 'accent'
                          : 'warning'
                    }
                  >
                    {proofMark}
                  </Badge>
                  <span className="u-muted" style={{ fontSize: 11.5 }}>
                    （在稿纸上右键可换签）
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
                  padding: '10px 12px',
                  borderRadius: 'var(--vl-radius-control)',
                  backgroundColor: 'var(--vl-code-bg)',
                  border: '1px solid var(--vl-border)',
                  overflowX: 'auto',
                }}
              >
                <code className="vl-mono" style={{ fontSize: 12 }}>
                  {activeChapter.codeNote}
                </code>
              </div>

              <div className="u-between" style={{ paddingTop: 6 }}>
                <span className="u-muted">
                  三层字体同台：标题 <code>.vl-serif</code> × 正文 <code>--vl-font-ui</code> × 算式{' '}
                  <code>.vl-mono</code>
                </span>

                <Popover
                  align="end"
                  width={290}
                  trigger={
                    <Button size="xs" variant="outline">
                      + 批注页边校勘
                    </Button>
                  }
                >
                  {({ close }) => (
                    <div className="u-stack">
                      <Field label="新增校勘批注" htmlFor="ed-note-input">
                        <Input
                          id="ed-note-input"
                          size="sm"
                          value={draftNote}
                          onChange={(e) => setDraftNote(e.target.value)}
                          placeholder="输入排版或对比度审校意见…"
                        />
                      </Field>
                      <Button
                        size="xs"
                        variant="primary"
                        onClick={() => {
                          const clean = draftNote.trim()
                          if (!clean) return
                          setMarginalia((prev) => [...prev, clean])
                          setDraftNote('')
                          toast.success('已追加至左侧页边校勘记')
                          close()
                        }}
                      >
                        写入卷宗
                      </Button>
                    </div>
                  )}
                </Popover>
              </div>
            </article>
          </ContextMenu>
        </div>

        {/* Right: Issue Colophon & Print Metadata */}
        <aside className="ex-content" aria-label="刊期版权与付印元数据">
          <span className="u-label">刊期出版元数据（Colophon）</span>

          <Field label="预定付印日期" htmlFor="ed-issue-date">
            <DatePicker id="ed-issue-date" size="sm" value={issueDate} onChange={setIssueDate} />
          </Field>

          <Field label="索引主题词" htmlFor="ed-topics">
            <Combobox
              id="ed-topics"
              size="sm"
              multiple
              maxTagCount={2}
              value={keywords}
              onValueChange={(v) => setKeywords(v as string[])}
              options={[
                { value: 'typography', label: '三层字体排印' },
                { value: 'color-mix', label: '色彩语义派生' },
                { value: 'a11y', label: 'WCAG AA 对比度' },
                { value: 'spring', label: '物理阻尼曲线' },
              ]}
            />
          </Field>

          <DescriptionList
            columns={1}
            items={[
              { label: '当前纸张主题', value: <code className="vl-mono">{theme}</code> },
              { label: '版心字阶参数', value: `${fontSize.toFixed(1)}px / ${lineHeight.toFixed(2)}` },
              { label: '审校状态', value: proofMark },
            ]}
          />

          <Button
            block
            variant="primary"
            status={stampStatus}
            statusText={stampStatus === 'loading' ? '正在核封版心…' : '清样已签章归档'}
            onClick={stampProof}
          >
            签署本节清样付印
          </Button>
        </aside>
      </div>
    </div>
  )
}
