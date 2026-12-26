import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  DescriptionList,
  Group,
  Row,
  Select,
  Switch,
  toast,
} from 'vellen-ui'
import { PaletteIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const CARD_PROPS: PropRow[] = [
  {
    name: 'variant',
    type: "'default' | 'surface' | 'elevated'",
    default: "'default'",
    description: '卡片底色层级：默认纯白卡片（default）、柔和托盘底（surface）或浮起高光卡片（elevated）。',
  },
  {
    name: 'padding',
    type: "'default' | 'sm' | 'none'",
    default: "'default'",
    description: '内边距档位；内嵌满宽表格或列表时使用 padding="none" 可贴边对齐。',
  },
  {
    name: 'interactive',
    type: 'boolean',
    default: 'false',
    description: '开启悬停上浮阴影反馈，适合整张可点击的导航卡或模板卡。',
  },
]

export function CardDocPage() {
  return (
    <DocPage
      title="Card 复合卡片"
      lead="承载独立内容模块的圆角卡片容器，包含页眉、正文与底栏插槽，依靠柔和明度与轻阴影自然浮起。"
    >
      <DocSection
        title="变体"
        description="并排对比 default、surface、elevated 三种卡片层次。"
      >
        <Demo
          layout="block"
          code={`<Card variant="default">...</Card>
<Card variant="surface">...</Card>
<Card variant="elevated">...</Card>`}
        >
          <div className="u-grid-2">
            {(
              [
                { variant: 'default', title: '默认白卡 (default)', desc: '日常信息块与统计卡片首选样式。' },
                { variant: 'surface', title: '柔和底面 (surface)', desc: '适合次级说明区块或卡片内嵌套容器。' },
                { variant: 'elevated', title: '浮起卡片 (elevated)', desc: '带更清晰阴影层次，适合重点推荐内容。' },
              ] as const
            ).map((item) => (
              <Card key={item.variant} variant={item.variant}>
                <CardHeader>
                  <strong>{item.title}</strong>
                </CardHeader>
                <CardContent>
                  <span className="u-muted">{item.desc}</span>
                </CardContent>
                <CardFooter className="u-between">
                  <span className="u-muted">今日更新</span>
                  <Button size="xs" variant="secondary">查看</Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="可点击卡片"
        description="开启 interactive 后悬停会轻微上浮，搭配 tabIndex={0} 支持键盘回车激活。"
      >
        <Demo
          layout="block"
          code={`<Card
  interactive
  tabIndex={0}
  role="button"
  className="vl-focusable"
  onClick={() => toast.success('已选择该模板')}
>
  <CardContent>...</CardContent>
</Card>`}
        >
          <div className="u-grid-2">
            {[
              { title: '周报与会议纪要模板', tag: '文档', desc: '预设本周进展、待办跟进与讨论记录分段' },
              { title: '产品版本发布清单', tag: '协作', desc: '包含上线前检查项、变更摘要与通知对象' },
            ].map((item) => (
              <Card
                key={item.title}
                interactive
                tabIndex={0}
                role="button"
                className="vl-focusable"
                onClick={() => toast.success(`已启用模板：${item.title}`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    toast.success(`已启用模板：${item.title}`)
                  }
                }}
              >
                <CardContent className="u-stack-sm">
                  <div className="u-between">
                    <strong>{item.title}</strong>
                    <Badge size="sm" variant="default">{item.tag}</Badge>
                  </div>
                  <span className="u-muted">{item.desc}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="CardProps（CardHeader / CardContent / CardFooter 继承 HTMLAttributes<HTMLDivElement> 并支持 ref）"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发"
          rows={CARD_PROPS}
        />
        <A11yNotes
          items={[
            <>整卡可点击时建议配合 <code>interactive tabIndex=&#123;0&#125; role=&quot;button&quot; className=&quot;vl-focusable&quot;</code> 并响应 <code>Enter</code> / <code>Space</code> 键。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const ROW_PROPS: PropRow[] = [
  {
    name: 'label',
    type: 'React.ReactNode',
    required: true,
    description: '左侧主标题。',
  },
  {
    name: 'description',
    type: 'React.ReactNode',
    description: '标题下方的补充说明。',
  },
  {
    name: 'leading',
    type: 'React.ReactNode',
    description: '行首图标或头像槽位。',
  },
  {
    name: 'control',
    type: 'React.ReactNode',
    description: '行尾操作控件（如 Switch、Select 或 Button）。',
  },
  {
    name: 'onClick',
    type: 'React.MouseEventHandler<HTMLDivElement>',
    description: '传入后整行支持悬停高亮与键盘点击触发。',
  },
]

export function GroupDocPage() {
  const [autoBackup, setAutoBackup] = useState(true)
  const [lang, setLang] = useState('zh-CN')

  return (
    <DocPage
      title="Group & Row 设置分组"
      lead="桌面偏好设置风格的圆角分组列表，自动处理相邻行的柔和分割线与首尾圆角。"
    >
      <DocSection
        title="基础用法"
        description="每行可灵活组合前置图标、双行说明与右侧选择器、开关或操作按钮。"
      >
        <Demo
          layout="block"
          code={`<Group>
  <Row
    leading={<PaletteIcon size={16} />}
    label="界面语言"
    control={<Select size="sm" value={lang} onValueChange={setLang} options={...} />}
  />
  <Row
    label="每日自动备份"
    control={<Switch checked={autoBackup} onCheckedChange={setAutoBackup} />}
    onClick={() => setAutoBackup((v) => !v)}
  />
</Group>`}
        >
          <div style={{ maxWidth: 520, margin: '0 auto' }}>
            <Group>
              <Row
                leading={<PaletteIcon size={16} />}
                label="界面显示语言"
                description="更改后立即刷新菜单与日期格式"
                control={
                  <div style={{ width: 140 }}>
                    <Select
                      size="sm"
                      value={lang}
                      onValueChange={setLang}
                      options={[
                        { value: 'zh-CN', label: '简体中文' },
                        { value: 'en-US', label: 'English' },
                      ]}
                    />
                  </div>
                }
              />
              <Row
                label="每日自动云端备份"
                description="每天凌晨自动保留一份历史快照"
                control={
                  <Switch
                    checked={autoBackup}
                    onCheckedChange={setAutoBackup}
                    aria-label="每日自动云端备份"
                  />
                }
                onClick={() => setAutoBackup((v) => !v)}
              />
              <Row
                label="清理离线图片缓存"
                description="当前已占用 128 MB 本地空间"
                control={
                  <Button
                    size="xs"
                    variant="secondary"
                    onClick={() => toast.success('已释放 128 MB 缓存')}
                  >
                    立即清理
                  </Button>
                }
              />
            </Group>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="RowProps（Group 继承 React.HTMLAttributes<HTMLDivElement> 并支持 ref）"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发"
          rows={ROW_PROPS}
        />
        <A11yNotes
          items={[
            <>传入 <code>onClick</code> 时自动赋予 <code>role=&quot;button&quot; tabIndex=0</code>，并自动隔离右侧 <code>control</code> 内子控件的点击冒泡，避免重复触发。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const DESC_LIST_PROPS: PropRow[] = [
  {
    name: 'items',
    type: 'readonly DescriptionItem[]',
    required: true,
    description: '键值对数组，每项为 { label: ReactNode, value: ReactNode }。',
  },
  {
    name: 'columns',
    type: '1 | 2 | 3',
    default: '2',
    description: '桌面端网格列数（窄屏自动折为单列）。',
  },
  {
    name: 'variant',
    type: "'bordered' | 'plain'",
    default: "'bordered'",
    description: '外观样式：带柔和边框网格（bordered）或无框阅读样式（plain）。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层 <dl> 附加类名。',
  },
]

const SAMPLE_META = [
  { label: '团队名称', value: 'Vellen Studio' },
  { label: '当前套餐', value: <Badge size="sm" variant="accent">团队版</Badge> },
  { label: '成员人数', value: '18 / 50 人' },
  { label: '已用空间', value: <span className="vl-mono">14.2 GB</span> },
  { label: '创建时间', value: '2026-03-15' },
  { label: '账单状态', value: <Badge size="sm" variant="verified">正常</Badge> },
]

export function DescriptionListDocPage() {
  return (
    <DocPage
      title="DescriptionList 描述列表"
      lead="基于语义化 <dl> 标签的键值详情网格，适合展示账号资料、订单信息与项目属性。"
    >
      <DocSection
        title="有框网格"
        description="默认的 bordered 样式自带清晰柔和的单元格分栏，支持 1、2、3 列排布。"
      >
        <Demo
          layout="block"
          code={`<DescriptionList columns={3} variant="bordered" items={items} />`}
        >
          <DescriptionList columns={3} variant="bordered" items={SAMPLE_META} />
        </Demo>
      </DocSection>

      <DocSection
        title="无框样式"
        description="variant=&quot;plain&quot; 去掉外侧框线，适合嵌入已有背景的卡片或抽屉内部。"
      >
        <Demo
          layout="block"
          code={`<DescriptionList columns={2} variant="plain" items={items} />`}
        >
          <Card>
            <CardContent>
              <DescriptionList columns={2} variant="plain" items={SAMPLE_META.slice(0, 4)} />
            </CardContent>
          </Card>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="DescriptionListProps（DescriptionItem 为 { label, value }）"
          extendsNote="继承 React.HTMLAttributes<HTMLDListElement>，支持 ref 转发至 <dl>"
          rows={DESC_LIST_PROPS}
        />
        <A11yNotes
          items={[
            <>采用原生 <code>&lt;dl&gt;</code>、<code>&lt;dt&gt;</code> 与 <code>&lt;dd&gt;</code> 描述列表结构，读屏软件可准确朗读每一组名称与数值的对应关系。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}
