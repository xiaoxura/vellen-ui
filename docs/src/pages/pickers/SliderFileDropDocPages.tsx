import { useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  Field,
  FileDrop,
  Slider,
  type FileDropRejection,
  toast,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const SLIDER_PROPS: PropRow[] = [
  {
    name: 'value',
    type: 'number',
    description: '受控当前数值。',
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
    description: '拖动或按键盘方向键调节时的实时回调。',
  },
  {
    name: 'min',
    type: 'number',
    default: '0',
    description: '最小值。',
  },
  {
    name: 'max',
    type: 'number',
    default: '100',
    description: '最大值。',
  },
  {
    name: 'step',
    type: 'number',
    default: '1',
    description: '步长（支持整数或小数，如 0.05）。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用滑块。',
  },
  {
    name: 'id / name',
    type: 'string',
    description: '关联 <Field htmlFor> 的 DOM id 与原生表单字段名。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层容器附加类名。',
  },
  {
    name: 'aria-label / aria-labelledby / aria-describedby',
    type: 'string',
    description: '无障碍名称与关联说明元素 ID。',
  },
  {
    name: 'data-testid',
    type: 'string',
    description: '测试定位标识。',
  },
]

export function SliderDocPage() {
  const [volume, setVolume] = useState(68)
  const [fontSize, setFontSize] = useState(16)
  const [lineHeight, setLineHeight] = useState(1.7)

  return (
    <DocPage
      title="Slider 滑块"
      lead="拖动调节连续区间数值，基于原生 range 控件实现顺滑的拖动与键盘调节手感。"
    >
      <DocSection
        title="基础用法"
        description="支持整数与小数步长，适合音量、屏幕亮度与字号比例调节。"
      >
        <Demo
          layout="block"
          code={`<Slider min={0} max={100} value={volume} onChange={setVolume} />
<Slider min={13} max={22} step={1} value={fontSize} onChange={setFontSize} />
<Slider min={1.3} max={2.1} step={0.05} value={lineHeight} onChange={setLineHeight} />`}
        >
          <div className="u-stack" style={{ maxWidth: 480, margin: '0 auto' }}>
            <Field label={`媒体音量：${volume}%`} htmlFor="sl-vol">
              <Slider id="sl-vol" min={0} max={100} value={volume} onChange={setVolume} />
            </Field>

            <div className="u-grid-2">
              <Field label={`阅读字号：${fontSize}px`} htmlFor="sl-font">
                <Slider id="sl-font" min={13} max={22} step={1} value={fontSize} onChange={setFontSize} />
              </Field>
              <Field label={`段落行高：${lineHeight.toFixed(2)}`} htmlFor="sl-lh">
                <Slider id="sl-lh" min={1.3} max={2.1} step={0.05} value={lineHeight} onChange={setLineHeight} />
              </Field>
            </div>

            <div
              style={{
                padding: '14px 18px',
                borderRadius: 'var(--vl-radius-card)',
                backgroundColor: 'var(--vl-card)',
                border: '1px solid var(--vl-border)',
                fontSize,
                lineHeight,
              }}
            >
              舒适的界面应当留有呼吸余地，让内容自然呈现而不显得局促。
            </div>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="禁用">
        <Demo layout="block">
          <div style={{ maxWidth: 380, margin: '0 auto' }}>
            <Field label="锁定默认值 (disabled)" hint="80%">
              <Slider disabled defaultValue={80} aria-label="禁用滑块" />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="SliderProps"
          extendsNote="继承 Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'step'>，支持 ref 转发至底层 <input type='range'>"
          rows={SLIDER_PROPS}
        />
        <A11yNotes
          items={[
            <>保留原生 <code>&lt;input type=&quot;range&quot;&gt;</code> 键盘交互：聚焦后支持方向键单步调节、<code>PageUp</code> / <code>PageDown</code> 大步调节与 <code>Home</code> / <code>End</code> 极值跳转。</>,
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
    description: '受控文件列表（省略时由组件内部管理已选文件队列）。',
  },
  {
    name: 'onFilesChange',
    type: '(files: File[]) => void',
    description: '有效文件新增或移除时的回调。',
  },
  {
    name: 'accept',
    type: 'string',
    description: '允许的文件类型或扩展名（如 ".png,.jpg,.pdf"）。',
  },
  {
    name: 'multiple',
    type: 'boolean',
    default: 'true',
    description: '是否允许多选累加；设为 false 时新文件会替换旧文件。',
  },
  {
    name: 'maxSize',
    type: 'number',
    description: '单文件最大字节数（如 2 * 1024 * 1024 代表 2 MB），超出时触发 onReject。',
  },
  {
    name: 'maxFiles',
    type: 'number',
    description: '最多允许保留的文件数量，超出部分触发 onReject。',
  },
  {
    name: 'onReject',
    type: '(rejected: FileDropRejection[]) => void',
    description: '文件因超大小（file-too-large）、超数量（too-many-files）或格式不符（invalid-type）被拦截时的回调。',
  },
  {
    name: 'compact',
    type: 'boolean',
    default: 'false',
    description: '紧凑横条模式，适合放入弹窗或抽屉表单中。',
  },
  {
    name: 'error',
    type: 'boolean | string',
    description: '错误高亮边框，自动设置 aria-invalid="true"。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用拖拽与点击选择。',
  },
  {
    name: 'title',
    type: 'React.ReactNode',
    default: "'拖拽文件到此处，或点击选择'",
    description: '上传区主标题。',
  },
  {
    name: 'hint',
    type: 'React.ReactNode',
    default: "'支持本地文件上传'",
    description: '上传区补充提示（常用于说明格式与大小限制）。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层容器附加类名。',
  },
]

const REASON_LABELS: Record<FileDropRejection['reason'], string> = {
  'file-too-large': '超出 2 MB 大小上限',
  'too-many-files': '超出 3 个文件上限',
  'invalid-type': '文件格式不支持（仅限 .png / .jpg / .pdf）',
}

export function FileDropDocPage() {
  const [files, setFiles] = useState<File[]>([])
  const [rejections, setRejections] = useState<FileDropRejection[]>([])

  const simulateOversize = () => {
    const fakeBig = new File([new Uint8Array(2.6 * 1024 * 1024)], 'high-res-poster.png', {
      type: 'image/png',
    })
    setRejections([{ file: fakeBig, reason: 'file-too-large' }])
  }

  return (
    <DocPage
      title="FileDrop 拖拽上传"
      lead="支持拖拽或点击选择本地文件，内置文件格式、单个体积与总数量前置校验，并展示已选文件列表。"
    >
      <DocSection
        title="文件校验"
        description="支持拖入本地文件或点击按钮模拟超大小拦截，已选文件支持逐项移除。"
      >
        <Demo
          layout="col"
          code={`<FileDrop
  accept=".png,.jpg,.pdf"
  maxSize={2 * 1024 * 1024}
  maxFiles={3}
  files={files}
  onFilesChange={setFiles}
  onReject={setRejections}
  title="拖拽图片或 PDF 到此处，或点击上传"
  hint="支持 .png / .jpg / .pdf，单个不超过 2 MB，最多 3 份"
/>`}
        >
          <div className="u-stack" style={{ width: '100%', maxWidth: 500 }}>
            <FileDrop
              accept=".png,.jpg,.pdf"
              maxSize={2 * 1024 * 1024}
              maxFiles={3}
              files={files}
              onFilesChange={(next) => {
                setFiles(next)
                setRejections([])
              }}
              onReject={setRejections}
              error={rejections.length > 0}
              title="拖拽图片或 PDF 到此处，或点击上传"
              hint="支持 .png / .jpg / .pdf，单个 ≤ 2 MB，最多 3 份"
            />

            <div className="u-row">
              <Button size="xs" variant="secondary" onClick={simulateOversize}>
                模拟超大文件拦截
              </Button>
              {files.length > 0 && (
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setFiles([])
                    toast.info('已清空已选文件')
                  }}
                >
                  清空全部 ({files.length})
                </Button>
              )}
              {files.length > 0 && <Badge variant="code">已选 {files.length} 份</Badge>}
            </div>

            {rejections.length > 0 && (
              <Alert
                tone="danger"
                title={`有 ${rejections.length} 个文件未通过校验`}
                description={rejections
                  .map((r) => `${r.file.name}：${REASON_LABELS[r.reason]}`)
                  .join('；')}
                onClose={() => setRejections([])}
              />
            )}
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="紧凑与禁用"
        description="开启 compact 可切换为单行紧凑条，适合嵌入弹窗表单。"
      >
        <Demo layout="block">
          <div className="u-grid-2">
            <Field label="紧凑横条 (compact)">
              <FileDrop compact multiple={false} title="上传头像图片" hint="单文件替换模式" />
            </Field>
            <Field label="禁用状态 (disabled)">
              <FileDrop compact disabled title="当前无上传权限" />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="FileDropProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>，支持 ref 转发至外层容器 <div>"
          rows={FILE_DROP_PROPS}
        />
        <A11yNotes
          items={[
            <>上传区带有 <code>role=&quot;button&quot; tabIndex=0</code>，可通过键盘聚焦后按 <code>Enter</code> 或 <code>Space</code> 打开系统文件选择框。</>,
            <>已选文件列表中的移除按钮均带有清晰的 <code>aria-label=&quot;移除 &lt;文件名&gt;&quot;</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}
