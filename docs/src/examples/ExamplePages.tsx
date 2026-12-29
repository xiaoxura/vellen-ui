import { Badge, Button } from 'vellen-ui'
import { href } from '../router'
import { EXAMPLES, findExample } from './registry'

/** 嵌在首页面板里的完整应用：顶部一行标题 + 全屏打开，下面固定高度 */
export function ExampleEmbed({ slug }: { slug: string }) {
  const meta = findExample(slug)
  if (!meta) return null
  return (
    <div className="app-embed">
      <div className="app-embed__bar">
        <span className="app-embed__title">{meta.title}</span>
        <Button size="sm" variant="ghost" href={href(`/examples/${meta.slug}`)}>
          全屏打开 ↗
        </Button>
      </div>
      <div className="app-embed__body">{meta.render()}</div>
    </div>
  )
}

/** /examples：所有示例的卡片列表 */
export function ExamplesIndex() {
  return (
    <main className="gal-main">
      <div className="gal-head">
        <h1 className="gal-title">示例应用</h1>
      </div>
      <p className="examples-lead">
        用 vellen-ui 搭出来的完整界面。每个示例都能直接操作，代码只用了组件库和少量页面样式。
      </p>
      <div className="examples-grid">
        {EXAMPLES.map((ex) => (
          <a key={ex.slug} href={href(`/examples/${ex.slug}`)} className="examples-card vl-focusable">
            <div className="examples-card__head">
              <Badge size="sm" variant={ex.kind === 'full' ? 'accent' : 'default'}>{ex.domain}</Badge>
              <span className="examples-card__arrow" aria-hidden="true">↗</span>
            </div>
            <h2 className="examples-card__title">{ex.title}</h2>
            <p className="examples-card__desc">{ex.description}</p>
          </a>
        ))}
      </div>
    </main>
  )
}

/** /examples/:slug：完整应用铺满视口；旧场景按内容高度展示 */
export function ExamplePage({ slug }: { slug: string }) {
  const meta = findExample(slug)
  if (!meta) return <ExamplesIndex />
  if (meta.kind === 'scene') {
    return (
      <main className="gal-main">
        <div className="examples-page-bar">
          <a href={href('/examples')} className="examples-back vl-focusable">← 全部示例</a>
          <span className="examples-page-bar__title">{meta.title}</span>
        </div>
        {meta.render()}
      </main>
    )
  }
  return (
    <main className="app-page">
      <div className="examples-page-bar">
        <a href={href('/examples')} className="examples-back vl-focusable">← 全部示例</a>
        <span className="examples-page-bar__title">{meta.title}</span>
      </div>
      <div className="app-page__body">{meta.render()}</div>
    </main>
  )
}
