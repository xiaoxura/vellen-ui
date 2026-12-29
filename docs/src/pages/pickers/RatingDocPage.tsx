import { useState } from 'react'
import { Button, Rating, Textarea, toast } from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const RATING_PROPS: PropRow[] = [
  {
    name: 'value',
    type: 'number',
    description: '受控分数。只读模式下支持小数（如 4.6），会按比例填充最后一颗星。',
  },
  {
    name: 'defaultValue',
    type: 'number',
    default: '0',
    description: '非受控初始分数。',
  },
  {
    name: 'onValueChange',
    type: '(value: number) => void',
    description: '分数变化回调，参数为整数星数；清除时为 0。',
  },
  {
    name: 'max',
    type: 'number',
    default: '5',
    description: '星星总数。',
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: "'md'",
    description: '星星尺寸：14 / 20 / 26px。',
  },
  {
    name: 'readOnly',
    type: 'boolean',
    default: 'false',
    description: '只读展示，渲染为 role="img"，适合商品评分。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用评分。',
  },
  {
    name: 'allowClear',
    type: 'boolean',
    default: 'true',
    description: '再次点击当前分数时清零。',
  },
  {
    name: 'getItemLabel',
    type: '(score: number, max: number) => string',
    description: '每颗星的无障碍名称，默认是「N 星」。',
  },
]

const MOOD = ['', '很差', '一般', '还行', '满意', '超赞'] as const

export function RatingDocPage() {
  const [score, setScore] = useState(4)
  const [note, setNote] = useState('')

  return (
    <DocPage
      title="Rating 评分"
      lead="用星星收集或展示评价。颜色跟随强调色，悬停时预览分数，只读模式支持小数分。"
    >
      <DocSection title="基础用法" description="点击选择分数，再点一次当前分数可以清零。">
        <Demo
          code={`const [score, setScore] = useState(4)

<Rating aria-label="这次服务" value={score} onValueChange={setScore} />`}
        >
          <div className="u-row" style={{ gap: 14 }}>
            <Rating aria-label="这次服务" value={score} onValueChange={setScore} />
            <span className="u-muted" style={{ minWidth: 40 }}>{MOOD[score] || '未评分'}</span>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="尺寸" description="sm 适合列表和卡片，lg 适合独立的评价页。">
        <Demo
          code={`<Rating size="sm" defaultValue={3} aria-label="小号" />
<Rating size="md" defaultValue={4} aria-label="标准" />
<Rating size="lg" defaultValue={5} aria-label="大号" />`}
        >
          <Rating size="sm" defaultValue={3} aria-label="小号评分" />
          <Rating size="md" defaultValue={4} aria-label="标准评分" />
          <Rating size="lg" defaultValue={5} aria-label="大号评分" />
        </Demo>
      </DocSection>

      <DocSection title="只读与小数" description="readOnly 下传入小数，最后一颗星按比例填充。">
        <Demo
          code={`<Rating readOnly value={4.6} size="sm" />
<span>4.6（128 条评价）</span>`}
        >
          <div className="u-row" style={{ gap: 8 }}>
            <Rating readOnly value={4.6} size="sm" />
            <span className="u-muted">4.6（128 条评价）</span>
          </div>
          <div className="u-row" style={{ gap: 8 }}>
            <Rating readOnly value={3.3} size="sm" />
            <span className="u-muted">3.3（12 条评价）</span>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="评价表单" description="和 Textarea、Button 组合成一个完整的反馈卡片。">
        <Demo layout="block">
          <div className="u-stack" style={{ maxWidth: 420, margin: '0 auto' }}>
            <div className="u-between">
              <strong style={{ fontSize: 14 }}>给这次服务打个分</strong>
              <span className="u-muted">{MOOD[score] || '未评分'}</span>
            </div>
            <Rating size="lg" aria-label="给这次服务打个分" value={score} onValueChange={setScore} />
            <Textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="说说哪里做得好（选填）"
              aria-label="补充说明"
            />
            <Button
              variant="primary"
              disabled={score === 0}
              onClick={() => {
                toast.success(`已提交 ${score} 星评价`)
                setNote('')
              }}
            >
              提交评价
            </Button>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="禁用">
        <Demo>
          <Rating disabled defaultValue={2} aria-label="禁用评分" />
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="RatingProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>，ref 转发至外层 <div role='radiogroup'>（只读时为 role='img'）"
          rows={RATING_PROPS}
        />
        <A11yNotes
          items={[
            <>交互模式使用 <code>role=&quot;radiogroup&quot;</code>，每颗星是 <code>role=&quot;radio&quot;</code> 按钮，请给组件传 <code>aria-label</code>。</>,
            <>只有当前分数那颗星在 Tab 序列里；<code>←</code> <code>→</code> <code>↑</code> <code>↓</code> 调整分数，<code>Home</code> / <code>End</code> 跳到最低和最高分。</>,
            <>只读模式渲染为 <code>role=&quot;img&quot;</code>，默认名称是「评分 4.6 / 5」，也可以自己传 <code>aria-label</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}
