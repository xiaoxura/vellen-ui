import type React from 'react'
import { EditorialDeskExample } from '../home/EditorialDeskExample'
import { ReleaseStudioExample } from '../home/ReleaseStudioExample'
import { AnalyticsApp } from './analytics'
import { MailApp } from './mail'
import { AiStudioApp } from './ai-studio'
import { ShopApp } from './shop'

export interface ExampleMeta {
  slug: string
  title: string
  /** 领域标签，显示在示例页卡片上 */
  domain: string
  description: string
  /** full：自带侧栏和滚动区域的完整应用；scene：旧的场景演示，高度随内容 */
  kind: 'full' | 'scene'
  render: () => React.ReactNode
}

export const EXAMPLES: readonly ExampleMeta[] = [
  {
    slug: 'analytics',
    title: '数据分析看板',
    domain: '数据分析',
    description: '指标卡、趋势图、渠道分布和客户表格，切换时间范围后所有数字一起变化。',
    kind: 'full',
    render: () => <AnalyticsApp />,
  },
  {
    slug: 'mail',
    title: '邮箱',
    domain: '邮箱',
    description: '三栏收件箱：文件夹、邮件列表、阅读区，支持搜索、加星、归档和写信。',
    kind: 'full',
    render: () => <MailApp />,
  },
  {
    slug: 'shop',
    title: '电商商城',
    domain: '电商',
    description: '商品列表、详情、购物车和结账流程，购物车数量在各个页面之间同步。',
    kind: 'full',
    render: () => <ShopApp />,
  },
  {
    slug: 'ai-studio',
    title: 'AI 对话与生图工作台',
    domain: 'AI 工作台',
    description: '串联思考过程、工具调用、流式输出、文生图显影、文件树与拖拽分栏的完整 AI 创作界面。',
    kind: 'full',
    render: () => <AiStudioApp />,
  },
  {
    slug: 'release',
    title: '版本发布台',
    domain: '工程协作',
    description: '构建产物、灰度发布步骤和发布记录，演示表格、步骤条与时间轴。',
    kind: 'scene',
    render: () => <ReleaseStudioExample />,
  },
  {
    slug: 'editorial',
    title: '排版阅读室',
    domain: '内容阅读',
    description: '长文排版、目录和批注侧栏，演示衬线排版与内容型组件。',
    kind: 'scene',
    render: () => <EditorialDeskExample />,
  },
]

export const findExample = (slug: string) => EXAMPLES.find((e) => e.slug === slug)
