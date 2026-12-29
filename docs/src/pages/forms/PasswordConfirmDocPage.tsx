import { useState } from 'react'
import {
  Button,
  Card,
  CardContent,
  PasswordConfirm,
  toast,
  type PasswordConfirmState,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const PASSWORD_CONFIRM_PROPS: PropRow[] = [
  {
    name: 'value',
    type: 'string',
    description: '受控主密码值。',
  },
  {
    name: 'defaultValue',
    type: 'string',
    default: "''",
    description: '非受控初始主密码。',
  },
  {
    name: 'confirmValue',
    type: 'string',
    description: '受控确认密码值。',
  },
  {
    name: 'defaultConfirmValue',
    type: 'string',
    default: "''",
    description: '非受控初始确认密码。',
  },
  {
    name: 'onValueChange',
    type: '(password: string, confirm: string, state: PasswordConfirmState) => void',
    description: '任一密码槽变化时触发，同时返回逐位比对状态与首个差异列索引。',
  },
  {
    name: 'minLength',
    type: 'number',
    default: '8',
    description: '校验通过所需的最小字符数。',
  },
  {
    name: 'passwordLabel',
    type: 'string',
    default: "'密码'",
    description: '上方主密码槽标签。',
  },
  {
    name: 'confirmLabel',
    type: 'string',
    default: "'确认密码'",
    description: '下方确认密码槽标签。',
  },
  {
    name: 'passwordPlaceholder',
    type: 'string',
    description: '主密码输入框占位文字。',
  },
  {
    name: 'confirmPlaceholder',
    type: 'string',
    description: '确认密码输入框占位文字。',
  },
  {
    name: 'idleHint',
    type: 'string',
    default: "'再输入一次以确认一致'",
    description: '未触发差异或匹配时的默认提示文案。',
  },
  {
    name: 'compareLabel',
    type: 'string',
    default: "'对比'",
    description: '差异态右侧一键同步明文对比按钮文案。',
  },
  {
    name: 'hideCompareLabel',
    type: 'string',
    default: "'隐藏'",
    description: '同步对比展开后的收起按钮文案。',
  },
  {
    name: 'autoHideOnMatch',
    type: 'boolean',
    default: 'true',
    description: '密码修正并匹配一致时，是否自动收起明文并触发圆点绿波。',
  },
  {
    name: 'showStatus',
    type: 'boolean',
    default: 'true',
    description: '是否展示底部逐位提示语及右侧对比按钮。',
  },
  {
    name: 'name',
    type: 'string',
    description: '主密码原生 <input> 的 name 属性。',
  },
  {
    name: 'confirmName',
    type: 'string',
    description: '确认密码原生 <input> 的 name 属性。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用输入与显隐切换按钮。',
  },
  {
    name: 'formatStatus',
    type: '(state: PasswordConfirmState, minLength: number) => React.ReactNode',
    description: '自定义底部状态栏文案渲染函数。',
  },
]

export function PasswordConfirmDocPage() {
  const [pw, setPw] = useState('vellen-studio-42')
  const [cf, setCf] = useState('vellen-stodio-42')
  const [valid, setValid] = useState(false)

  const handleChange = (nextPw: string, nextCf: string, st: PasswordConfirmState) => {
    setPw(nextPw)
    setCf(nextCf)
    setValid(st.valid)
  }

  return (
    <DocPage
      title="PasswordConfirm 密码逐位确认"
      lead="上下等宽对齐的双密码确认框。不一致时直接用纵向光束框出首个错位字符列，一键同步对比明文，修正匹配的瞬间从左到右扫过绿色圆点波纹。"
    >
      <DocSection
        title="逐位定位与一键对比"
        description="默认已填入一处第 10 位错别字（u 与 o）。点击「对比」同步查看明文，或直接点击光束内的错位字母就地修正，观察一致瞬间的翡翠绿波纹。"
      >
        <Demo
          layout="block"
          code={`const [pw, setPw] = useState('vellen-studio-42')
const [cf, setCf] = useState('vellen-stodio-42')
const [valid, setValid] = useState(false)

<PasswordConfirm
  value={pw}
  confirmValue={cf}
  onValueChange={(nextPw, nextCf, st) => {
    setPw(nextPw)
    setCf(nextCf)
    setValid(st.valid)
  }}
/>
<Button variant="primary" block disabled={!valid}>
  创建账号
</Button>`}
        >
          <div style={{ maxWidth: 400, margin: '0 auto' }}>
            <Card variant="elevated">
              <CardContent className="u-stack" style={{ gap: 16 }}>
                <div>
                  <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: '-0.02em' }}>
                    设置登录密码
                  </div>
                  <div className="u-muted" style={{ fontSize: 13, marginTop: 3 }}>
                    用于 studio@vellen.dev
                  </div>
                </div>

                <PasswordConfirm
                  value={pw}
                  confirmValue={cf}
                  onValueChange={handleChange}
                />

                <Button
                  variant="primary"
                  size="lg"
                  block
                  disabled={!valid}
                  onClick={() => toast.success('账号创建成功')}
                >
                  创建账号
                </Button>

                <div className="u-row" style={{ gap: 8, justifyContent: 'center' }}>
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => handleChange('vellen-studio-42', 'vellen-stodio-42', {
                      status: 'mismatch',
                      password: 'vellen-studio-42',
                      confirm: 'vellen-stodio-42',
                      mismatchIndex: 9,
                      mismatchIndices: [9],
                      valid: false,
                    })}
                  >
                    重现第 10 位错字
                  </Button>
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => handleChange('vellen-studio-42', 'vellen-studio-42', {
                      status: 'match',
                      password: 'vellen-studio-42',
                      confirm: 'vellen-studio-42',
                      mismatchIndex: null,
                      mismatchIndices: [],
                      valid: true,
                    })}
                  >
                    一键修正
                  </Button>
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => handleChange('', '', {
                      status: 'idle',
                      password: '',
                      confirm: '',
                      mismatchIndex: null,
                      mismatchIndices: [],
                      valid: false,
                    })}
                  >
                    清空重输
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="少字、多字与匹配态"
        description="除单字拼写错误外，还能准确标出少字（虚线占位圆点）、多字与匹配成功的绿色徽标状态。"
      >
        <Demo layout="block">
          <div className="u-grid-2">
            <PasswordConfirm
              defaultValue="vellen-2026"
              defaultConfirmValue="vellen-20"
            />
            <PasswordConfirm
              defaultValue="vellen-2026"
              defaultConfirmValue="vellen-2026"
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="自定义文案与禁用"
        description="支持切换英文或业务自定义提示文案，也可以通过 autoHideOnMatch={false} 保持明文不自动收起。"
      >
        <Demo
          layout="block"
          code={`<PasswordConfirm
  passwordLabel="Password"
  confirmLabel="Confirm password"
  idleHint="Type it once more to be sure"
  compareLabel="Compare"
  hideCompareLabel="Hide"
  autoHideOnMatch={false}
  defaultValue="vellen-studio-42"
  defaultConfirmValue="vellen-stodio-42"
  formatStatus={(st, min) => {
    if (st.status === 'too-short') return \`At least \${min} characters\`
    if (st.status === 'match') return 'Passwords match'
    if (st.status === 'mismatch' && st.mismatchIndex !== null) {
      return \`Character \${st.mismatchIndex + 1} is different\`
    }
    return 'Type it once more to be sure'
  }}
/>`}
        >
          <div className="u-grid-2">
            <PasswordConfirm
              passwordLabel="Password"
              confirmLabel="Confirm password"
              idleHint="Type it once more to be sure"
              compareLabel="Compare"
              hideCompareLabel="Hide"
              autoHideOnMatch={false}
              defaultValue="vellen-studio-42"
              defaultConfirmValue="vellen-stodio-42"
              formatStatus={(st, min) => {
                if (st.status === 'too-short') return `At least ${min} characters`
                if (st.status === 'match') return 'Passwords match'
                if (st.status === 'mismatch' && st.mismatchIndex !== null) {
                  return `Character ${st.mismatchIndex + 1} is different`
                }
                return 'Type it once more to be sure'
              }}
            />
            <PasswordConfirm
              disabled
              defaultValue="locked-password"
              defaultConfirmValue="locked-password"
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="PasswordConfirmProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>，ref 转发至外层 <div>"
          rows={PASSWORD_CONFIRM_PROPS}
        />
        <A11yNotes
          items={[
            <>两个槽位底层均为原生 <code>&lt;input autoComplete=&quot;new-password&quot;&gt;</code>，完整支持密码管理器、方向键选区、复制粘贴与屏幕阅读器。</>,
            <>底部状态栏带有 <code>role=&quot;status&quot;</code> 与 <code>aria-live=&quot;polite&quot;</code>，差异态自动给输入框同步 <code>aria-invalid=&quot;true&quot;</code>。</>,
            <>仅建议用于注册或重置密码确认流程，切勿用于登录页已有密码校验。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}
