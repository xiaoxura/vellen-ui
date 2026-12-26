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
    description: '温润微灰默认浅色',
    colorMode: 'light',
    swatches: { bg: '#F9F9FB', surface: '#FDFDFE', accent: '#2563EB', text: '#14151A' },
  },
  {
    id: 'caogao',
    name: '草稿',
    description: '暖白手稿纸张',
    colorMode: 'light',
    swatches: { bg: '#F7F5F0', surface: '#FCFBF8', accent: '#2B5B84', text: '#1C1917' },
  },
  {
    id: 'lindi',
    name: '林地',
    description: '植物标本室松柏绿',
    colorMode: 'light',
    swatches: { bg: '#F4F8F6', surface: '#FAFDFB', accent: '#1F6E58', text: '#11201A' },
  },
  {
    id: 'yuanma',
    name: '源码',
    description: '清爽冷灰画布',
    colorMode: 'light',
    swatches: { bg: '#F6F8FA', surface: '#FBFCFE', accent: '#0969DA', text: '#0F172A' },
  },
  {
    id: 'luhuo',
    name: '炉火',
    description: '典雅书房琥珀赭石',
    colorMode: 'light',
    swatches: { bg: '#F9F6F0', surface: '#FEFDF9', accent: '#B85814', text: '#1F1814' },
  },
  {
    id: 'guidao',
    name: '轨道',
    description: '精密观测深空蓝灰',
    colorMode: 'light',
    swatches: { bg: '#F6F7FB', surface: '#FCFCFF', accent: '#3B5BDB', text: '#121826' },
  },
  {
    id: 'ningjing',
    name: '宁静',
    description: '器皿青灰画布',
    colorMode: 'light',
    swatches: { bg: '#F4F8F9', surface: '#FAFDFE', accent: '#0E7490', text: '#102024' },
  },
  {
    id: 'jujiao',
    name: '聚焦',
    description: '极简纯单色体系',
    colorMode: 'light',
    swatches: { bg: '#F7F7F8', surface: '#FCFCFD', accent: '#18181B', text: '#0A0A0C' },
  },
  {
    id: 'zhanfang',
    name: '绽放',
    description: '淡紫雾温润调性',
    colorMode: 'light',
    swatches: { bg: '#F9F7FC', surface: '#FDFCFF', accent: '#6D28D9', text: '#1A1423' },
  },
  {
    id: 'xiandaipai',
    name: '现代派',
    description: '瑞士出版朱红点缀',
    colorMode: 'light',
    swatches: { bg: '#F7F7F6', surface: '#FCFCFB', accent: '#C83E2B', text: '#141414' },
  },
  {
    id: 'yinshua',
    name: '印刷',
    description: '顶刊胶版米纸油墨',
    colorMode: 'light',
    swatches: { bg: '#F4F1EA', surface: '#FAF8F3', accent: '#1D4E89', text: '#1A1917' },
  },
  {
    id: 'nuanzhi',
    name: '暖纸',
    description: '陶土期刊暖纸',
    colorMode: 'light',
    swatches: { bg: '#F7F3EC', surface: '#FCF9F4', accent: '#B8522E', text: '#1F1D1A' },
  },
  {
    id: 'wuye',
    name: '午夜',
    description: '深邃天文蓝暗色',
    colorMode: 'dark',
    swatches: { bg: '#0E1116', surface: '#141920', accent: '#58A6FF', text: '#E6EDF3' },
  },
  {
    id: 'wenji',
    name: '文集',
    description: '夜间暖炭精读',
    colorMode: 'dark',
    swatches: { bg: '#151311', surface: '#1C1917', accent: '#DDA15E', text: '#EAE4DC' },
  },
  {
    id: 'huabu',
    name: '画布',
    description: '暗室蓝灰专业画板',
    colorMode: 'dark',
    swatches: { bg: '#11141B', surface: '#171C25', accent: '#6895F2', text: '#E5E9F0' },
  },
  {
    id: 'tanye',
    name: '碳夜代码',
    description: '极客高净度碳黑',
    colorMode: 'dark',
    swatches: { bg: '#0B0C0E', surface: '#121418', accent: '#38BDF8', text: '#F1F5F9' },
  },
] as const

const DARK_THEME_IDS = new Set<string>(
  VELLEN_THEMES.filter((t) => t.colorMode === 'dark').map((t) => t.id),
)

export function inferThemeColorMode(themeId: string): VellenColorMode {
  return DARK_THEME_IDS.has(themeId) ? 'dark' : 'light'
}
