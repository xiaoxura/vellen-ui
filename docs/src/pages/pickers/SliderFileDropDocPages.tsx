import { useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Field,
  FileDrop,
  Slider,
  Switch,
  type FileDropRejection,
  toast,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const SLIDER_PROPS: PropRow[] = [
  {
    name: 'value',
    type: 'number',
    description: '受控滑块当前数值。',
  },
  {
    name: 'defaultValue',
    type: 'number',
    default: 'min (0)',
    description: '非受控初始数值。',
  },
  {
    name: 'onChange',
    type: '(value: number) => void',
    description: '拖拽或键盘方向键调整时的实时数值回调。',
  },
  {
    name: 'min',
    type: 'number',
    default: '0',
    description: '轨道最小值。',
  },
  {
    name: 'max',
    type: 'number',
    default: '100',
    description: '轨道最大值。',
  },
  {
    name: 'step',
    type: 'number',
    default: '1',
    description: '步进粒度（支持整数或小数如 0.05）。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用滑块交互。',
  },
  {
    name: 'id / name',
    type: 'string',
    description: '关联 <Field htmlFor> 的 DOM id 与原生表单提交字段名。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层容器附加类名。',
  },
  {
    name: 'aria-label / aria-labelledby / aria-describedby',
    type: 'string',
    description: '滑块无障碍名称与辅助描述元素 ID。',
  },
  {
    name: 'data-testid',
    type: 'string',
    description: '自动化测试定位标识（透传至底层 range input）。',
  },
]

export function SliderDocPage() {
  const [fontSize, setFontSize] = useState(16)
  const [lineHeight, setLineHeight] = useState(1.7)
  const [trafficWeight, setTrafficWeight] = useState(35)

  return (
    <DocPage
      title="Slider 滑块"
      subtitle="Slider"
      lead="基于原生 <input type='range'> 深度定制的连续区间拖拽控件。利用 CSS 百分比轨道实时填充强调色，兼具零延迟拖拽手感、丝滑触控兼容与零额外 JS 拖拽监听开销。"
      importCode="import { Slider } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/slider.css"
    >
      <DocSection
        title="实时排版与权重调节台"
        description="支持整数与小数步长（step={0.05}），搭配 tabular-nums 数值徽标实现无抖动读数。"
      >
        <Demo
          layout="block"
          code={`<Slider min={13} max={22} step={1} value={fontSize} onChange={setFontSize} />
<Slider min={1.3} max={2.1} step={0.05} value={lineHeight} onChange={setLineHeight} />`}
        >
          <Card style={{ maxWidth: 'min(100%, 560px)' }}>
            <CardHeader>
              <div className="u-between">
                <strong>数字校样排版调音器</strong>
                <Badge variant="code">
                  {fontSize}px / {lineHeight.toFixed(2)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="u-stack">
              <div className="u-grid-2">
                <Field label={`正文字号：${fontSize}px`} htmlFor="sl-font">
                  <Slider
                    id="sl-font"
                    min={13}
                    max={22}
                    step={1}
                    value={fontSize}
                    onChange={setFontSize}
                  />
                </Field>
                <Field label={`段落行高：${lineHeight.toFixed(2)}`} htmlFor="sl-lh">
                  <Slider
                    id="sl-lh"
                    min={1.3}
                    max={2.1}
                    step={0.05}
                    value={lineHeight}
                    onChange={setLineHeight}
                  />
                </Field>
              </div>

              <div
                style={{
                  padding: '14px 16px',
                  borderRadius: 'var(--vl-radius-card)',
                  backgroundColor: 'var(--vl-surface)',
                  border: '1px solid var(--vl-border)',
                  fontSize,
                  lineHeight,
                }}
              >
                好的界面设计应当像精良排印的纸质手册：网格严谨、留白得体，在连续数小时的高强度审阅中依然不抢夺内容的注意力。
              </div>
            </CardContent>
          </Card>
        </Demo>
      </DocSection>

      <DocSection title="常规流量配比与禁用态">
        <Demo layout="col">
          <div style={{ maxWidth: 'min(100%, 420px)' }} className="u-stack">
            <Field label={`金丝雀分流权重 (${trafficWeight}%)`} htmlFor="sl-canary">
              <Slider
                id="sl-canary"
                min={0}
                max={100}
                step={5}
                value={trafficWeight}
                onChange={setTrafficWeight}
              />
            </Field>
            <Field label="锁定基线阈值 (disabled)">
              <Slider disabled defaultValue={80} aria-label="锁定阈值" />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="SliderProps"
          extendsNote="继承 Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'step'>，支持 ref 转发至底层 <input type='range'>"
          rows={SLIDER_PROPS}
        />
        <A11yNotes
          items={[
            <>完全保留浏览器原生 <code>&lt;input type=&quot;range&quot;&gt;</code> 无障碍能力：聚焦时支持 <code>ArrowLeft</code> / <code>ArrowRight</code> / <code>ArrowUp</code> / <code>ArrowDown</code> 单步调节，<code>PageUp</code> / <code>PageDown</code> 大步跨越以及 <code>Home</code> / <code>End</code> 极值跳转。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const FILE_DROP_PROPS: PropRow[] = [
  {
    name: 'files',
    type: 'File[]',
    description: '受控文件列表（不传时由组件内部非受控维护已选文件队列及逐项移除）。',
  },
  {
    name: 'onFilesChange',
    type: '(files: File[]) => void',
    description: '通过校验的有效文件列表新增或点击移除单项时的回调。',
  },
  {
    name: 'accept',
    type: 'string',
    description: '允许的 MIME 类型或扩展名白名单（如 ".json,.yml,image/*"），不匹配文件在拖拽和选文件时均会被拦截。',
  },
  {
    name: 'multiple',
    type: 'boolean',
    default: 'true',
    description: '是否允许多文件累加选择；false 时每次新选文件直接替换旧文件。',
  },
  {
    name: 'maxSize',
    type: 'number',
    description: '单文件最大字节数上限（如 2 * 1024 * 1024 代表 2 MB）；超出时拦截并触发 onReject。',
  },
  {
    name: 'maxFiles',
    type: 'number',
    description: '队列最多允许保留的文件总数；超出配额的文件将被拦截并记入 onReject。',
  },
  {
    name: 'onReject',
    type: '(rejected: FileDropRejection[]) => void',
    description: '文件因超体积（file-too-large）、超数量（too-many-files）或类型不符（invalid-type）被拒收时的结构化回调。',
  },
  {
    name: 'compact',
    type: 'boolean',
    default: 'false',
    description: '启用紧凑横条内嵌模式，适合放置在空间有限的侧滑抽屉或弹窗表单中。',
  },
  {
    name: 'error',
    type: 'boolean | string',
    description: '错误态红色虚线边框与 aria-invalid="true" 标记。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用拖拽与点击选文件。',
  },
  {
    name: 'title',
    type: 'React.ReactNode',
    default: "'拖拽文件到此处，或点击选择'",
    description: '拖拽区主引导标题。',
  },
  {
    name: 'hint',
    type: 'React.ReactNode',
    default: "'支持本地文件上传'",
    description: '拖拽区副说明提示（适合标注格式与大小上限）。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层容器自定义类名。',
  },
]

const REASON_LABELS: Record<FileDropRejection['reason'], string> = {
  'file-too-large': '超出单文件大小上限 (2 MB)',
  'too-many-files': '超出最大文件数量上限 (3 个)',
  'invalid-type': '文件扩展名不在白名单内 (.json / .yml / .md)',
}

export function FileDropDocPage() {
  const [compact, setCompact] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [rejections, setRejections] = useState<FileDropRejection[]>([])

  const simulateOversize = () => {
    const fakeBig = new File([new Uint8Array(2.6 * 1024 * 1024)], 'heap-snapshot-prod.raw', {
      type: 'application/octet-stream',
    })
    setRejections([{ file: fakeBig, reason: 'file-too-large' }])
  }

  return (
    <DocPage
      title="FileDrop 拖拽上传"
      subtitle="FileDrop"
      lead="带上传云图标、格式/体积/数量三重前置校验拦截与已选队列管理的本地文件拖放区。既支持宽幅面板拖放，也提供 compact 紧凑表单条模式。"
      importCode="import { FileDrop, type FileDropRejection } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/file-drop.css"
    >
      <DocSection
        title="类型、大小与数量前置拦截（maxSize / maxFiles / onReject）"
        description="支持拖入本地文件或点击模拟超限文件拦截，已选列表实时展示格式化字节大小并支持逐项移除。"
      >
        <Demo
          layout="col"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <div className="u-row" style={{ gap: 8 }}>
                <span className="u-label">紧凑横条模式 (compact)</span>
                <Switch size="sm" checked={compact} onCheckedChange={setCompact} />
              </div>
              <div className="u-row" style={{ gap: 6 }}>
                <Button size="xs" variant="outline" onClick={simulateOversize}>
                  模拟超体积文件被拦截
                </Button>
                {files.length > 0 && (
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => {
                      setFiles([])
                      toast.info('已清空待上传队列')
                    }}
                  >
                    清空队列 ({files.length})
                  </Button>
                )}
              </div>
            </div>
          }
          code={`<FileDrop
  compact={${compact}}
  accept=".json,.yml,.yaml,.md"
  maxSize={2 * 1024 * 1024}
  maxFiles={3}
  files={files}
  onFilesChange={(next) => { setFiles(next); setRejections([]) }}
  onReject={setRejections}
  title="拖入主题令牌或工作流配置"
  hint="支持 .json / .yml / .md，单文件 ≤ 2 MB，最多 3 份"
/>`}
        >
          <div style={{ maxWidth: 'min(100%, 540px)' }} className="u-stack">
            <FileDrop
              compact={compact}
              accept=".json,.yml,.yaml,.md"
              maxSize={2 * 1024 * 1024}
              maxFiles={3}
              files={files}
              onFilesChange={(next) => {
                setFiles(next)
                setRejections([])
              }}
              onReject={setRejections}
              error={rejections.length > 0}
              title="拖入主题令牌清单或工作流配置"
              hint="仅限 .json / .yml / .md，单文件 ≤ 2 MB，最多 3 份"
            />

            {rejections.length > 0 && (
              <Alert
                tone="danger"
                title={`已拦截 ${rejections.length} 个不符合规范的文件`}
                description={rejections
                  .map((r) => `${r.file.name}：${REASON_LABELS[r.reason]}`)
                  .join('；')}
                onClose={() => setRejections([])}
              />
            )}
          </div>
        </Demo>
      </DocSection>

      <DocSection title="禁用与紧凑内嵌边界">
        <Demo layout="block">
          <div className="u-grid-2">
            <Field label="紧凑内嵌上传 (compact)" description="适合嵌入弹窗表单">
              <FileDrop compact multiple={false} title="上传 GPG 公钥证书 (.asc)" hint="单文件替换模式" />
            </Field>
            <Field label="只读冻结态 (disabled)">
              <FileDrop compact disabled title="发布封网期间暂停构件上传" />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="FileDropProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>，支持 ref 转发至外层容器 <div>"
          rows={FILE_DROP_PROPS}
        />
        <A11yNotes
          items={[
            <>拖放区自身渲染为可聚焦的 <code>role=&quot;button&quot; tabIndex=0</code> 容器，纯键盘用户可通过 <code>Tab</code> 聚焦后按 <code>Enter</code> 或 <code>Space</code> 直接唤起系统文件选择对话框。</>,
            <>已选文件列表中的每一项移除按钮均携带精确的 <code>aria-label=&quot;移除 &lt;文件名&gt;&quot;</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}
