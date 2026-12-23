import { useState } from 'react'
import { Button, Segmented } from 'vellen-ui'
import { href } from '../router'
import { AccountExample, AnalyticsExample, WorkspaceExample } from './Examples'
import { Showcase } from './Showcase'

type HomeTab = 'components' | 'workspace' | 'account' | 'analytics'

export function Home() {
  const [tab, setTab] = useState<HomeTab>('components')

  return (
    <main className="home-main">
      <section className="home-hero">
        <div>
          <h1 className="home-hero__title">安静、克制、富有纸墨触感的 React 组件库</h1>
          <p className="home-hero__sub">
            零运行时依赖，纯 CSS <code className="vl-mono">@layer components</code> 架构。以 6 项基础色 +{' '}
            <code className="vl-mono">color-mix()</code> 自动衍生 16 套主题，并内置紧凑/舒展双密度档位，让多项目在统一风格下自在保持个性。
          </p>
        </div>
        <div className="u-row">
          <Button variant="primary" href={href('/components')}>
            浏览全部组件
          </Button>
          <Button variant="secondary" href={href('/docs/getting-started')}>
            阅读文档
          </Button>
        </div>
      </section>

      <div className="home-bar">
        <Segmented
          aria-label="首页展示切换"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'components', label: '组件小样' },
            { value: 'workspace', label: '项目协作' },
            { value: 'account', label: '账号中心' },
            { value: 'analytics', label: '数据看板' },
          ]}
        />
      </div>

      <div className="home-panel" data-kind={tab === 'components' ? 'components' : 'example'}>
        {tab === 'components' && <Showcase />}
        {tab === 'workspace' && <WorkspaceExample />}
        {tab === 'account' && <AccountExample />}
        {tab === 'analytics' && <AnalyticsExample />}
      </div>

      <nav className="home-cta" aria-label="继续探索">
        <Button variant="primary" href={href('/components')}>
          浏览全部组件总览
        </Button>
        <Button variant="outline" href={href('/docs/theming')}>
          了解多项目主题定制方案
        </Button>
      </nav>
    </main>
  )
}
