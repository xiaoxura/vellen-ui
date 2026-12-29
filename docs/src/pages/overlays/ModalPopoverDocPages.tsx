import { useState } from 'react'
import {
  Badge,
  Button,
  DescriptionList,
  Dialog,
  Drawer,
  Field,
  Input,
  Popover,
  Select,
  Steps,
  type DialogSize,
  type DrawerSide,
  type DrawerSize,
  toast,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const DIALOG_PROPS: PropRow[] = [
  { name: 'open', type: 'boolean', required: true, description: '受控打开状态。' },
  { name: 'onClose', type: '() => void', required: true, description: '请求关闭回调（点击遮罩、关闭按钮或按 Escape 触发）。' },
  { name: 'title', type: 'React.ReactNode', description: '头部标题，自动关联 aria-labelledby。' },
  { name: 'description', type: 'React.ReactNode', description: '标题下方的说明文字，自动关联 aria-describedby。' },
  { name: 'headerActions', type: 'React.ReactNode', description: '标题栏右侧附加区域。' },
  { name: 'footer', type: 'React.ReactNode', description: '底部操作按钮区。' },
  { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'", default: "'md'", description: '对话框宽度档位（full 为全屏面板）。' },
  { name: 'preventClose', type: 'boolean', default: 'false', description: '禁止点击遮罩或按 Escape 关闭，适合关键表单提交过程。' },
  { name: 'hideHeader', type: 'boolean', default: 'false', description: '隐藏默认头部栏。' },
  { name: 'disableBodyScroll', type: 'boolean', default: 'false', description: '禁用弹窗内容区默认滚动，交由内部自定义列表接管。' },
  { name: 'closeLabel', type: 'string', default: "'关闭'", description: '右上角关闭按钮的无障碍 aria-label。' },
  { name: 'children', type: 'React.ReactNode', required: true, description: '弹窗主体内容。' },
  { name: 'className / bodyClassName', type: 'string', description: '分别附加到面板外框与内容区的类名。' },
  { name: 'aria-labelledby / aria-describedby', type: 'string', description: '自定义无障碍关联标题与描述元素 ID。' },
]

export function DialogDocPage() {
  const [activeSize, setActiveSize] = useState<DialogSize | null>(null)
  const [lockedOpen, setLockedOpen] = useState(false)
  const [docName, setDocName] = useState('2027 产品路线图')
  const [visibility, setVisibility] = useState('team')

  return (
    <DocPage
      title="Dialog 模态对话框"
      lead="居中弹出的模态对话框，自动管理背景滚动锁定、Tab 焦点循环与嵌套浮层的 Escape 逐层关闭。"
    >
      <DocSection
        title="尺寸"
        description="提供 sm 到 full 六档宽度，在对话框内部展开下拉菜单时按 Escape 只会先收起下拉菜单。"
      >
        <Demo
          code={`<Dialog
  open={open}
  onClose={() => setOpen(false)}
  size="md"
  title="新建项目文档"
  footer={<><Button variant="ghost" onClick={...}>取消</Button><Button variant="primary">创建</Button></>}
>
  ...
</Dialog>`}
        >
          {(
            [
              { size: 'sm', label: '紧凑弹窗 (sm)' },
              { size: 'md', label: '标准弹窗 (md)' },
              { size: 'lg', label: '宽幅弹窗 (lg)' },
              { size: 'xl', label: '大号弹窗 (xl)' },
            ] as const
          ).map((item) => (
            <Button
              key={item.size}
              variant={item.size === 'md' ? 'primary' : 'secondary'}
              onClick={() => setActiveSize(item.size)}
            >
              {item.label}
            </Button>
          ))}
        </Demo>

        <Dialog
          open={activeSize !== null}
          onClose={() => setActiveSize(null)}
          size={activeSize ?? 'md'}
          title="新建项目文档"
          description="创建后可随时邀请团队成员共同编辑。"
          headerActions={<Badge size="sm" variant="code">{activeSize ?? 'md'}</Badge>}
          footer={
            <>
              <Button variant="ghost" onClick={() => setActiveSize(null)}>
                取消
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  toast.success(`已创建文档「${docName}」`)
                  setActiveSize(null)
                }}
              >
                确认创建
              </Button>
            </>
          }
        >
          <div className="u-stack">
            <Field label="文档标题" htmlFor="dlg-title" required>
              <Input
                id="dlg-title"
                data-autofocus="true"
                value={docName}
                onChange={(e) => setDocName(e.target.value)}
              />
            </Field>
            <Field label="可见范围（展开后按 ESC 仅收起下拉列表）" htmlFor="dlg-vis">
              <Select
                id="dlg-vis"
                value={visibility}
                onValueChange={setVisibility}
                options={[
                  { value: 'team', label: '全部团队成员可见' },
                  { value: 'private', label: '仅自己与受邀成员可见' },
                ]}
              />
            </Field>
          </div>
        </Dialog>
      </DocSection>

      <DocSection
        title="防误关锁定"
        description="开启 preventClose 后，点击半透明遮罩与按键盘 Escape 均不会关闭弹窗。"
      >
        <Demo code={`<Dialog open={open} onClose={() => setOpen(false)} preventClose title="正在保存更改">...</Dialog>`}>
          <Button variant="secondary" onClick={() => setLockedOpen(true)}>
            体验防误关弹窗 (preventClose)
          </Button>
        </Demo>

        <Dialog
          open={lockedOpen}
          onClose={() => setLockedOpen(false)}
          size="sm"
          preventClose
          title="确认离开当前编辑页？"
          description="已开启 preventClose，点击外部遮罩不会关闭，请通过下方按钮确认。"
          footer={
            <>
              <Button variant="ghost" onClick={() => setLockedOpen(false)}>
                继续编辑
              </Button>
              <Button variant="primary" onClick={() => setLockedOpen(false)}>
                保存并离开
              </Button>
            </>
          }
        >
          <span className="u-muted">当前还有 2 处未同步的段落草稿。</span>
        </Dialog>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="DialogProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>，支持 ref 转发至对话框面板 <div>"
          rows={DIALOG_PROPS}
        />
        <A11yNotes
          items={[
            <>带有 <code>role=&quot;dialog&quot; aria-modal=&quot;true&quot;</code>，为子输入框标记 <code>data-autofocus=&quot;true&quot;</code> 可在打开时自动聚焦，关闭后焦点退回触发按钮。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const DRAWER_PROPS: PropRow[] = [
  { name: 'open', type: 'boolean', required: true, description: '受控打开状态。' },
  { name: 'onClose', type: '() => void', required: true, description: '请求关闭回调。' },
  { name: 'side', type: "'left' | 'right' | 'bottom'", default: "'right'", description: '滑出边缘：left / right 侧滑抽屉，或 bottom 底部面板（带拖拽手柄可下拉关闭）。' },
  { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl'", default: "'md'", description: '抽屉面板宽度档位（320 / 420 / 560 / 720px）。' },
  { name: 'title / description', type: 'React.ReactNode', description: '顶栏标题与补充说明。' },
  { name: 'headerActions / footer', type: 'React.ReactNode', description: '顶栏右侧附加区与底部固定操作栏。' },
  { name: 'preventClose / hideHeader', type: 'boolean', default: 'false / false', description: '防误关锁定与隐藏默认顶栏。' },
  { name: 'closeLabel', type: 'string', default: "'关闭抽屉'", description: '关闭按钮的无障碍标签。' },
  { name: 'children', type: 'React.ReactNode', required: true, description: '抽屉主体内容。' },
  { name: 'className / bodyClassName', type: 'string', description: '外框与滚动内容区附加类名。' },
]

export function DrawerDocPage() {
  const [config, setConfig] = useState<{ side: DrawerSide; size: DrawerSize } | null>(null)

  return (
    <DocPage
      title="Drawer 侧滑抽屉"
      lead="从屏幕边缘滑出的侧边面板，适合在不打断主列表阅读的前提下查看详情或调整筛选。"
    >
      <DocSection
        title="方向与尺寸"
        description="支持右侧与左侧滑出，以及 sm、md、lg、xl 四档面板宽度。"
      >
        <Demo
          code={`<Drawer open={open} onClose={() => setOpen(false)} side="right" size="md" title="文档详情">
  ...
</Drawer>`}
        >
          <Button variant="primary" onClick={() => setConfig({ side: 'right', size: 'md' })}>
            右侧标准抽屉 (md)
          </Button>
          <Button variant="secondary" onClick={() => setConfig({ side: 'left', size: 'sm' })}>
            左侧导航抽屉 (left · sm)
          </Button>
          <Button variant="secondary" onClick={() => setConfig({ side: 'bottom', size: 'md' })}>
            底部面板 (bottom)
          </Button>
          <Button variant="secondary" onClick={() => setConfig({ side: 'right', size: 'lg' })}>
            右侧宽幅抽屉 (lg)
          </Button>
        </Demo>

        <Drawer
          open={config !== null}
          onClose={() => setConfig(null)}
          side={config?.side ?? 'right'}
          size={config?.size ?? 'md'}
          title="品牌视觉指南 2.0"
          description="点击遮罩或按 Escape 即可收起面板。"
          headerActions={<Badge size="sm" variant="verified">已发布</Badge>}
          footer={
            <>
              <Button variant="ghost" onClick={() => setConfig(null)}>
                关闭
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  toast.success('已导出文档摘要')
                  setConfig(null)
                }}
              >
                导出摘要
              </Button>
            </>
          }
        >
          <div className="u-stack" style={{ gap: 18 }}>
            <DescriptionList
              columns={1}
              items={[
                { label: '负责人', value: '林知微' },
                { label: '最近编辑', value: '今天 14:20' },
                { label: '协作成员', value: '14 人' },
              ]}
            />
            <Steps
              direction="vertical"
              current={3}
              items={[
                { title: '初稿撰写', description: '已完成全部章节框架' },
                { title: '团队评审', description: '收集并合并 6 条建议' },
                { title: '正式发布', description: '已同步至公开知识库' },
              ]}
            />
          </div>
        </Drawer>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="DrawerProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>，支持 ref 转发至抽屉面板 <div>"
          rows={DRAWER_PROPS}
        />
        <A11yNotes
          items={[
            <>带有 <code>role=&quot;dialog&quot; aria-modal=&quot;true&quot;</code>，自动约束键盘焦点并在减弱动效模式下跳过滑动位移。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const POPOVER_PROPS: PropRow[] = [
  { name: 'trigger', type: 'React.ReactElement', required: true, description: '触发按钮元素，自动注入点击事件与 aria-expanded。' },
  {
    name: 'children',
    type: 'ReactNode | ((controls: { close: () => void }) => ReactNode)',
    required: true,
    description: '气泡内容；支持传入渲染函数，便于内部按钮调用 close() 收起气泡。',
  },
  { name: 'open / defaultOpen', type: 'boolean', default: 'defaultOpen: false', description: '受控或非受控开启状态。' },
  { name: 'onOpenChange', type: '(open: boolean) => void', description: '开关状态变化回调。' },
  { name: 'align', type: "'start' | 'end'", default: "'start'", description: '与触发按钮的水平对齐边。' },
  { name: 'width', type: 'number', default: '280', description: '气泡宽度（px）。' },
  { name: 'className', type: 'string', description: '气泡面板附加类名。' },
  { name: 'aria-label', type: 'string', default: "'浮层'", description: '气泡面板的无障碍名称。' },
]

export function PopoverDocPage() {
  const [note, setNote] = useState('周五前补充移动端预览截图')

  return (
    <DocPage
      title="Popover 气泡卡片"
      lead="不遮挡页面背景的就近弹出卡片，支持函数式子元素一键关闭，适合添加批注、快捷筛选与小型说明。"
    >
      <DocSection
        title="基础与对齐"
        description="点击按钮在旁侧弹出纯白浮卡，点击外部区域或按 Escape 自动关闭。"
      >
        <Demo
          code={`<Popover width={300} trigger={<Button variant="secondary">添加备注</Button>}>
  {({ close }) => (
    <div className="u-stack">
      <Field label="备注内容"><Input value={note} onChange={...} /></Field>
      <Button size="xs" onClick={() => { save(); close() }}>保存</Button>
    </div>
  )}
</Popover>`}
        >
          <Popover
            width={300}
            aria-label="添加备注"
            trigger={<Button variant="secondary">左对齐备注卡 (start)</Button>}
          >
            {({ close }) => (
              <div className="u-stack">
                <Field label="添加备注" htmlFor="pop-note">
                  <Input
                    id="pop-note"
                    size="sm"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </Field>
                <div className="u-between">
                  <span className="u-muted">按 ESC 取消</span>
                  <Button
                    size="xs"
                    variant="primary"
                    onClick={() => {
                      toast.success('备注已保存')
                      close()
                    }}
                  >
                    保存
                  </Button>
                </div>
              </div>
            )}
          </Popover>

          <Popover
            align="end"
            width={250}
            aria-label="空间用量"
            trigger={<Button variant="outline">右对齐信息卡 (end)</Button>}
          >
            <div className="u-stack-sm">
              <strong>云端存储空间</strong>
              <span className="u-muted">当前已使用 14.2 GB / 50 GB，剩余空间充足。</span>
              <Badge size="sm" variant="verified">运行正常</Badge>
            </div>
          </Popover>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="PopoverProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>，支持 ref 转发至气泡面板 <div>"
          rows={POPOVER_PROPS}
        />
        <A11yNotes
          items={[
            <>触发器自动注入 <code>aria-haspopup=&quot;dialog&quot;</code> 与 <code>aria-expanded</code>；面板接入 <code>overlayStack</code> 并在贴近视口底部时自动向上翻转。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}
