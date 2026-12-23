export type VellenColorMode = 'light' | 'dark'
export type VellenDensity = 'compact' | 'comfortable'
export type VellenMotion = 'auto' | 'full' | 'reduced'

export type BuiltinThemeId =
  | 'qingxing'
  | 'caogao'
  | 'lindi'
  | 'yuanma'
  | 'luhuo'
  | 'guidao'
  | 'ningjing'
  | 'jujiao'
  | 'zhanfang'
  | 'xiandaipai'
  | 'yinshua'
  | 'nuanzhi'
  | 'wuye'
  | 'wenji'
  | 'huabu'
  | 'tanye'

export type VellenThemeId = BuiltinThemeId | (string & {})

export interface VellenThemeMeta {
  id: BuiltinThemeId
  name: string
  description: string
  colorMode: VellenColorMode
  swatches: {
    bg: string
    surface: string
    accent: string
    text: string
  }
}

export const VELLEN_THEMES: readonly VellenThemeMeta[] = [
  {
    id: 'qingxing',
    name: '清行',
    description: '纯白高净度默认浅色',
    colorMode: 'light',
    swatches: { bg: '#FFFFFF', surface: '#F7F7F7', accent: '#0169CC', text: '#0D0D0D' },
  },
  {
    id: 'caogao',
    name: '草稿',
    description: '暖白手稿纸张',
    colorMode: 'light',
    swatches: { bg: '#FAF8F5', surface: '#F2EFE9', accent: '#2B5B84', text: '#1C1917' },
  },
  {
    id: 'lindi',
    name: '林地',
    description: '植物标本室松柏绿',
    colorMode: 'light',
    swatches: { bg: '#F7FAF8', surface: '#EDF4F0', accent: '#1F6E58', text: '#10211B' },
  },
  {
    id: 'yuanma',
    name: '源码',
    description: '工程文档冷灰',
    colorMode: 'light',
    swatches: { bg: '#F8FAFC', surface: '#F1F5F9', accent: '#0969DA', text: '#0F172A' },
  },
  {
    id: 'luhuo',
    name: '炉火',
    description: '典雅书房琥珀赭石',
    colorMode: 'light',
    swatches: { bg: '#FDFBF7', surface: '#F6EFE6', accent: '#B45309', text: '#1F1814' },
  },
  {
    id: 'guidao',
    name: '轨道',
    description: '精密观测深空蓝灰',
    colorMode: 'light',
    swatches: { bg: '#F8F9FC', surface: '#EEF1F7', accent: '#3B5BDB', text: '#111827' },
  },
  {
    id: 'ningjing',
    name: '宁静',
    description: '实验室器皿青灰',
    colorMode: 'light',
    swatches: { bg: '#F7FAFA', surface: '#ECF3F4', accent: '#0E7490', text: '#0F1E22' },
  },
  {
    id: 'jujiao',
    name: '聚焦',
    description: '极简黑白单色高对比',
    colorMode: 'light',
    swatches: { bg: '#FFFFFF', surface: '#F4F4F5', accent: '#18181B', text: '#09090B' },
  },
  {
    id: 'zhanfang',
    name: '绽放',
    description: '克制靛紫调性',
    colorMode: 'light',
    swatches: { bg: '#FCFBFD', surface: '#F4F1F8', accent: '#6D28D9', text: '#1A1423' },
  },
  {
    id: 'xiandaipai',
    name: '现代派',
    description: '瑞士出版朱红点缀',
    colorMode: 'light',
    swatches: { bg: '#FAFAFA', surface: '#F0F0EE', accent: '#C83E2B', text: '#121212' },
  },
  {
    id: 'yinshua',
    name: '印刷',
    description: '顶刊胶版米纸油墨',
    colorMode: 'light',
    swatches: { bg: '#F6F4EE', surface: '#ECE8DF', accent: '#1D4E89', text: '#1A1A1A' },
  },
  {
    id: 'nuanzhi',
    name: '暖纸',
    description: '陶土期刊暖纸',
    colorMode: 'light',
    swatches: { bg: '#FAF7F2', surface: '#F4EFE6', accent: '#B8522E', text: '#1F1D1A' },
  },
  {
    id: 'wuye',
    name: '午夜',
    description: '深邃天文蓝暗色',
    colorMode: 'dark',
    swatches: { bg: '#0D1117', surface: '#161B22', accent: '#4DA3FF', text: '#E6EDF3' },
  },
  {
    id: 'wenji',
    name: '文集',
    description: '夜间暖炭精读',
    colorMode: 'dark',
    swatches: { bg: '#171513', surface: '#211E1B', accent: '#D99B52', text: '#EAE4DC' },
  },
  {
    id: 'huabu',
    name: '画布',
    description: '暗室蓝灰专业画板',
    colorMode: 'dark',
    swatches: { bg: '#12151C', surface: '#1B202B', accent: '#5B8DEF', text: '#E5E9F0' },
  },
  {
    id: 'tanye',
    name: '碳夜代码',
    description: '极客高锐度碳黑',
    colorMode: 'dark',
    swatches: { bg: '#0B0C0E', surface: '#14161A', accent: '#38BDF8', text: '#F1F5F9' },
  },
] as const

const DARK_THEME_IDS = new Set<string>(
  VELLEN_THEMES.filter((t) => t.colorMode === 'dark').map((t) => t.id),
)

export function inferThemeColorMode(themeId: string): VellenColorMode {
  return DARK_THEME_IDS.has(themeId) ? 'dark' : 'light'
}
