import { useState } from 'react'
import { SlidingTabs, toast } from 'vellen-ui'
import { CheckIcon, CopyIcon } from '../../../src/core/icons'
import { ExampleEmbed } from '../examples/ExamplePages'
import { Showcase } from './Showcase'
import { ThemeFoundryExample } from './ThemeFoundryExample'

type StageId = 'components' | 'analytics' | 'mail' | 'shop' | 'ai-studio' | 'foundry'

const STAGES: ReadonlyArray<{ id: StageId; label: string }> = [
  { id: 'components', label: '组件' },
  { id: 'analytics', label: '数据分析' },
  { id: 'mail', label: '邮箱' },
  { id: 'shop', label: '电商' },
  { id: 'ai-studio', label: 'AI 工坊' },
  { id: 'foundry', label: '调色工坊' },
]

export function Home() {
  const [stage, setStage] = useState<StageId>('components')
  const [cliCopied, setCliCopied] = useState(false)

  const copyInstallCmd = () => {
    const cmd = 'npm i vellen-ui'
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(cmd)
    }
    setCliCopied(true)
    toast.success('已复制安装命令')
    window.setTimeout(() => setCliCopied(false), 1800)
  }

  return (
    <main className="home-main">
      <div className="home-bar">
        <SlidingTabs
          className="stage-tabs"
          pillClassName="stage-tabs__pill"
          pillVariant="surface"
          role="tablist"
          aria-label="首页视图切换"
        >
          {STAGES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={stage === item.id}
              className="stage-tab-btn vl-focusable"
              onClick={() => setStage(item.id)}
            >
              {item.label}
            </button>
          ))}
        </SlidingTabs>

        <button
          type="button"
          className="home-cli-pill vl-focusable"
          onClick={copyInstallCmd}
          title="点击复制安装命令"
        >
          <span className="home-cli-pill__prompt">$</span>
          <span>npm i vellen-ui</span>
          <span
            className="home-cli-pill__icon"
            data-copied={cliCopied ? 'true' : undefined}
            aria-hidden="true"
          >
            {cliCopied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
          </span>
        </button>
      </div>

      <section className="home-tray" aria-label="组件与场景预览">
        {stage === 'components' && <Showcase />}
        {(stage === 'analytics' || stage === 'mail' || stage === 'shop' || stage === 'ai-studio') && (
          <ExampleEmbed key={stage} slug={stage} />
        )}
        {stage === 'foundry' && <ThemeFoundryExample />}
      </section>
    </main>
  )
}
