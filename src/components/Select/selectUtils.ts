import type React from 'react'

export interface SelectOptionItem {
  value: string
  label: string
  description?: React.ReactNode
  disabled?: boolean
}

export interface SelectOptionGroup {
  label: string
  disabled?: boolean
  options: readonly SelectOptionItem[]
}

export type SelectOptionEntry = SelectOptionItem | SelectOptionGroup

export interface FlatSelectOption extends SelectOptionItem {
  flatIndex: number
  groupLabel?: string
}

export interface SelectRenderOptionNode {
  kind: 'option'
  option: FlatSelectOption
}

export interface SelectRenderGroupNode {
  kind: 'group'
  label: string
  disabled?: boolean
  options: FlatSelectOption[]
}

export type SelectRenderNode = SelectRenderOptionNode | SelectRenderGroupNode

export interface ParsedSelectOptions {
  flatOptions: FlatSelectOption[]
  renderNodes: SelectRenderNode[]
}

interface ElementLike {
  type: unknown
  props?: Record<string, unknown>
}

const REACT_FRAGMENT_SYMBOL = Symbol.for('react.fragment')

function isElementLike(node: unknown): node is ElementLike {
  return typeof node === 'object' && node !== null && 'type' in node
}

function isFragmentType(type: unknown): boolean {
  return (
    type === REACT_FRAGMENT_SYMBOL ||
    (typeof type === 'symbol' && type.description === 'react.fragment')
  )
}

export function isSelectOptionGroup(entry: SelectOptionEntry): entry is SelectOptionGroup {
  return 'options' in entry && Array.isArray(entry.options)
}

export function normalizeSelectValue(
  value: string | number | readonly string[] | undefined | null,
): string {
  if (value === undefined || value === null) return ''
  if (Array.isArray(value)) {
    return value.length > 0 && value[0] !== undefined && value[0] !== null ? String(value[0]) : ''
  }
  return String(value)
}

export function extractOptionText(node: unknown): string {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(extractOptionText).join('')
  if (isElementLike(node) && node.props && 'children' in node.props) {
    return extractOptionText(node.props.children)
  }
  return ''
}

export function normalizeSelectOptions(entries: readonly SelectOptionEntry[]): ParsedSelectOptions {
  const flatOptions: FlatSelectOption[] = []
  const renderNodes: SelectRenderNode[] = []

  for (const entry of entries) {
    if (isSelectOptionGroup(entry)) {
      const groupDisabled = Boolean(entry.disabled)
      const groupOptions: FlatSelectOption[] = []
      for (const opt of entry.options) {
        const flatOpt: FlatSelectOption = {
          value: String(opt.value),
          label: opt.label,
          description: opt.description,
          disabled: groupDisabled || Boolean(opt.disabled),
          flatIndex: flatOptions.length,
          groupLabel: entry.label,
        }
        flatOptions.push(flatOpt)
        groupOptions.push(flatOpt)
      }
      if (groupOptions.length > 0) {
        renderNodes.push({
          kind: 'group',
          label: entry.label,
          disabled: groupDisabled,
          options: groupOptions,
        })
      }
    } else {
      const flatOpt: FlatSelectOption = {
        value: String(entry.value),
        label: entry.label,
        description: entry.description,
        disabled: Boolean(entry.disabled),
        flatIndex: flatOptions.length,
      }
      flatOptions.push(flatOpt)
      renderNodes.push({ kind: 'option', option: flatOpt })
    }
  }

  return { flatOptions, renderNodes }
}

export function parseSelectChildren(children: unknown): ParsedSelectOptions {
  const flatOptions: FlatSelectOption[] = []
  const renderNodes: SelectRenderNode[] = []

  const buildOption = (
    props: Record<string, unknown>,
    groupLabel?: string,
    groupDisabled = false,
  ): FlatSelectOption => {
    const rawText = extractOptionText(props.children).trim()
    const explicitLabel =
      props.label !== undefined && props.label !== null ? String(props.label) : ''
    const hasValueProp = props.value !== undefined && props.value !== null
    const label = rawText || explicitLabel || (hasValueProp ? String(props.value) : '')
    const value = hasValueProp ? String(props.value) : label

    const flatOpt: FlatSelectOption = {
      value,
      label,
      disabled: groupDisabled || Boolean(props.disabled),
      flatIndex: flatOptions.length,
      groupLabel,
    }
    flatOptions.push(flatOpt)
    return flatOpt
  }

  const collectGroupOptions = (
    node: unknown,
    groupLabel: string,
    groupDisabled: boolean,
    bucket: FlatSelectOption[],
  ): void => {
    if (node === null || node === undefined || typeof node === 'boolean') return
    if (Array.isArray(node)) {
      for (const item of node) collectGroupOptions(item, groupLabel, groupDisabled, bucket)
      return
    }
    if (!isElementLike(node)) return
    const props = node.props ?? {}
    if (isFragmentType(node.type)) {
      collectGroupOptions(props.children, groupLabel, groupDisabled, bucket)
      return
    }
    if (node.type === 'option') {
      bucket.push(buildOption(props, groupLabel, groupDisabled))
    }
  }

  const visit = (node: unknown): void => {
    if (node === null || node === undefined || typeof node === 'boolean') return
    if (Array.isArray(node)) {
      for (const item of node) visit(item)
      return
    }
    if (!isElementLike(node)) return
    const props = node.props ?? {}
    if (isFragmentType(node.type)) {
      visit(props.children)
      return
    }
    if (node.type === 'optgroup') {
      const groupLabel =
        props.label !== undefined && props.label !== null ? String(props.label) : ''
      const groupDisabled = Boolean(props.disabled)
      const groupOptions: FlatSelectOption[] = []
      collectGroupOptions(props.children, groupLabel, groupDisabled, groupOptions)
      if (groupOptions.length > 0) {
        renderNodes.push({
          kind: 'group',
          label: groupLabel,
          disabled: groupDisabled,
          options: groupOptions,
        })
      }
      return
    }
    if (node.type === 'option') {
      const flatOpt = buildOption(props)
      renderNodes.push({ kind: 'option', option: flatOpt })
    }
  }

  visit(children)
  return { flatOptions, renderNodes }
}

export function findSelectedOptionIndex(
  flatOptions: readonly FlatSelectOption[],
  normalizedValue: string,
): number {
  return flatOptions.findIndex((opt) => opt.value === normalizedValue)
}

export function findFirstEnabledIndex(flatOptions: readonly FlatSelectOption[]): number {
  return flatOptions.findIndex((opt) => !opt.disabled)
}

export function findLastEnabledIndex(flatOptions: readonly FlatSelectOption[]): number {
  for (let i = flatOptions.length - 1; i >= 0; i -= 1) {
    if (!flatOptions[i]?.disabled) return i
  }
  return -1
}

export function findNextEnabledIndex(
  flatOptions: readonly FlatSelectOption[],
  currentIndex: number,
  direction: 1 | -1,
): number {
  if (flatOptions.length === 0) return -1
  if (currentIndex < 0 || currentIndex >= flatOptions.length) {
    return direction > 0 ? findFirstEnabledIndex(flatOptions) : findLastEnabledIndex(flatOptions)
  }
  for (let i = currentIndex + direction; i >= 0 && i < flatOptions.length; i += direction) {
    if (!flatOptions[i]?.disabled) return i
  }
  if (!flatOptions[currentIndex]?.disabled) return currentIndex
  return direction > 0 ? findLastEnabledIndex(flatOptions) : findFirstEnabledIndex(flatOptions)
}

export function findTypeaheadMatchIndex(
  flatOptions: readonly FlatSelectOption[],
  query: string,
  startIndex: number,
): number {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery || flatOptions.length === 0) return -1

  const len = flatOptions.length
  const offset = startIndex >= 0 ? (startIndex + 1) % len : 0
  for (let i = 0; i < len; i += 1) {
    const idx = (offset + i) % len
    const opt = flatOptions[idx]
    if (!opt || opt.disabled) continue
    if (opt.label.trim().toLowerCase().startsWith(normalizedQuery)) return idx
  }
  return -1
}

export interface SelectMenuPositionInput {
  triggerRect: {
    top: number
    bottom: number
    left: number
    right: number
    width: number
    height: number
  }
  viewport: { width: number; height: number }
  estimatedHeight: number
  measuredWidth?: number
  maxHeight?: number
  gap?: number
  viewportPadding?: number
}

export interface SelectMenuPosition {
  openUp: boolean
  top?: number
  bottom?: number
  left: number
  minWidth: number
  maxWidth: number
  maxHeight: number
}

export function computeSelectMenuPosition({
  triggerRect,
  viewport,
  estimatedHeight,
  measuredWidth,
  maxHeight = 280,
  gap = 5,
  viewportPadding = 8,
}: SelectMenuPositionInput): SelectMenuPosition {
  const maxViewportWidth = Math.max(120, viewport.width - viewportPadding * 2)
  const minWidth = Math.min(Math.max(0, triggerRect.width), maxViewportWidth)
  const maxWidth = Math.min(maxViewportWidth, Math.max(triggerRect.width, 360))

  const spaceBelow = Math.max(0, viewport.height - triggerRect.bottom - gap - viewportPadding)
  const spaceAbove = Math.max(0, triggerRect.top - gap - viewportPadding)
  const desiredHeight = Math.min(maxHeight, Math.max(36, estimatedHeight))
  const openUp = spaceBelow < desiredHeight && spaceAbove > spaceBelow

  const availableVertical = openUp ? spaceAbove : spaceBelow
  const effectiveMaxHeight = Math.max(88, Math.min(maxHeight, availableVertical))
  const effectiveWidth = Math.min(maxWidth, Math.max(minWidth, measuredWidth ?? minWidth))

  const left = Math.max(
    viewportPadding,
    Math.min(triggerRect.left, viewport.width - effectiveWidth - viewportPadding),
  )

  if (openUp) {
    return {
      openUp: true,
      bottom: Math.max(viewportPadding, viewport.height - triggerRect.top + gap),
      left,
      minWidth,
      maxWidth,
      maxHeight: effectiveMaxHeight,
    }
  }

  return {
    openUp: false,
    top: Math.max(
      viewportPadding,
      Math.min(viewport.height - viewportPadding, triggerRect.bottom + gap),
    ),
    left,
    minWidth,
    maxWidth,
    maxHeight: effectiveMaxHeight,
  }
}
