import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ts from 'typescript'
import { describe, expect, it, vi } from 'vitest'
import {
  Breadcrumb,
  CodeBlock,
  CommandPalette,
  ConfirmViewport,
  ContextMenu,
  Progress,
  Select,
  Tag,
  confirm,
  getAvatarInitials,
} from 'vellen-ui'

function walkSourceFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkSourceFiles(full))
    else if (
      (full.endsWith('.tsx') || full.endsWith('.ts')) &&
      !full.endsWith('.test.tsx') &&
      !full.endsWith('.test.ts')
    ) {
      out.push(full)
    }
  }
  return out.sort()
}

function unwrapExpression(expr: ts.Expression): ts.Expression {
  let cur = expr
  while (
    ts.isAsExpression(cur) ||
    ts.isParenthesizedExpression(cur) ||
    ts.isSatisfiesExpression(cur)
  ) {
    cur = cur.expression
  }
  return cur
}

interface ParsedMember {
  name: string
  required: boolean
  type: string
}

interface ParsedDocRow {
  name: string
  type: string
  default?: string
  required: boolean
}

describe('deep source-to-docs AST signature, default & runtime contract suite', () => {
  it('verifies prop names, type signatures, required flags, runtime defaults & extends/ref targets across all PropsTables', () => {
    const repoRoot = resolve(__dirname, '../..')
    const srcFiles = [
      ...walkSourceFiles(join(repoRoot, 'src/components')),
      ...walkSourceFiles(join(repoRoot, 'src/core')),
    ]

    const srcInterfaces = new Map<
      string,
      { file: string; heritage: string; members: ParsedMember[] }
    >()
    const srcTypeAliases = new Map<string, string>()
    const srcDefaults = new Map<string, Record<string, string>>()
    const srcForwardRefs = new Map<string, string>()

    for (const file of srcFiles) {
      const code = readFileSync(file, 'utf8')
      const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)
      const localConsts = new Map<string, string>()
      const localFns = new Map<string, ts.FunctionLikeDeclarationBase>()

      sf.forEachChild((node) => {
        if (ts.isTypeAliasDeclaration(node)) {
          srcTypeAliases.set(
            node.name.text,
            node.type.getText(sf).replace(/\s+/g, ' ').replace(/^\|\s*/, ''),
          )
        }
        if (ts.isVariableStatement(node)) {
          for (const decl of node.declarationList.declarations) {
            if (ts.isIdentifier(decl.name) && decl.initializer) {
              const constVal = decl.name.text.startsWith('DEFAULT_COLOR')
                ? decl.name.text
                : unwrapExpression(decl.initializer).getText(sf)
              localConsts.set(decl.name.text, constVal)
              const init = unwrapExpression(decl.initializer)
              if (ts.isArrowFunction(init) || ts.isFunctionExpression(init)) {
                localFns.set(decl.name.text, init)
              }
            }
          }
        }
        if (ts.isFunctionDeclaration(node) && node.name) {
          localFns.set(node.name.text, node)
        }
      })

      const extractParamDefaults = (fn?: ts.FunctionLikeDeclarationBase) => {
        const defs: Record<string, string> = {}
        if (!fn || fn.parameters.length === 0) return defs
        const firstParam = fn.parameters[0]
        if (ts.isObjectBindingPattern(firstParam.name)) {
          for (const el of firstParam.name.elements) {
            const propName = (el.propertyName ?? el.name)
              .getText(sf)
              .replace(/^['"]|['"]$/g, '')
            if (el.initializer) {
              const raw = el.initializer.getText(sf)
              defs[propName] = localConsts.get(raw) ?? raw
            }
          }
        }
        return defs
      }

      const visit = (node: ts.Node) => {
        if (
          ts.isInterfaceDeclaration(node) &&
          node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
        ) {
          const name = node.name.text
          if (name !== 'IconProps' && name !== 'SortIconProps') {
            const heritage =
              node.heritageClauses?.map((h) => h.getText(sf).replace(/\s+/g, ' ')).join(' ') ?? ''
            const members: ParsedMember[] = []
            for (const m of node.members) {
              if (ts.isPropertySignature(m)) {
                members.push({
                  name: m.name.getText(sf).replace(/^['"]|['"]$/g, ''),
                  required: !m.questionToken,
                  type: m.type ? m.type.getText(sf).replace(/\s+/g, ' ') : 'unknown',
                })
              }
            }
            srcInterfaces.set(name, { file, heritage, members })
          }
        }

        if (ts.isVariableDeclaration(node) && node.initializer && ts.isIdentifier(node.name)) {
          const compName = node.name.text
          const init = unwrapExpression(node.initializer)
          let fn: ts.FunctionLikeDeclarationBase | undefined
          if (
            ts.isCallExpression(init) &&
            init.expression.getText(sf).includes('forwardRef')
          ) {
            const arg0 = init.arguments[0] ? unwrapExpression(init.arguments[0]) : undefined
            if (arg0 && ts.isIdentifier(arg0)) fn = localFns.get(arg0.text)
            else if (arg0 && (ts.isArrowFunction(arg0) || ts.isFunctionExpression(arg0))) fn = arg0
            const explicitRef = init.typeArguments?.[0]?.getText(sf) ?? ''
            const paramRef = fn?.parameters[1]?.type?.getText(sf) ?? ''
            srcForwardRefs.set(compName, explicitRef || paramRef || 'forwarded')
          } else if (ts.isArrowFunction(init) || ts.isFunctionExpression(init)) {
            fn = init
          }
          if (fn && /^[A-Z]/.test(compName)) {
            srcDefaults.set(compName, extractParamDefaults(fn))
          }
        }

        if (
          ts.isFunctionDeclaration(node) &&
          node.name &&
          node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) &&
          /^[A-Z]/.test(node.name.text)
        ) {
          srcDefaults.set(node.name.text, extractParamDefaults(node))
        }

        ts.forEachChild(node, visit)
      }
      visit(sf)
    }

    const PRESERVED_TYPE_IDENTIFIERS = new Set([
      'T',
      'File',
      'HTMLElement',
      'HTMLDivElement',
      'HTMLSpanElement',
      'HTMLInputElement',
      'HTMLButtonElement',
      'HTMLTableElement',
      'HTMLOListElement',
      'HTMLDListElement',
      'HTMLTextAreaElement',
      'ReactNode',
      'ReactElement',
      'CSSProperties',
      'MouseEventHandler',
      'TableColumn',
      'SelectChangeEvent',
      'SelectOptionItem',
      'SelectOptionGroup',
      'ComboboxOption',
      'RadioOption',
      'SegmentedOption',
      'TabItem',
      'StepItem',
      'BreadcrumbItem',
      'AccordionItem',
      'TimelineItem',
      'CommandItem',
      'DropdownMenuEntry',
      'DescriptionItem',
      'FileDropRejection',
      'SuggestionItem',
      'TreeNode',
      'PasswordConfirmState',
      'ThemeId',
    ])

    const canonicalizeType = (rawType: string): string => {
      let out = rawType.replace(/\bReact\./g, '').replace(/\s+/g, ' ').trim()
      for (let pass = 0; pass < 4; pass += 1) {
        out = out.replace(
          /\b([A-Z][A-Za-z0-9_]*)\b/g,
          (_match, id: string, offset: number, full: string) => {
          if (PRESERVED_TYPE_IDENTIFIERS.has(id)) return id
          if (srcTypeAliases.has(id)) {
            const aliased = srcTypeAliases.get(id)!
            const nextIsArray = full.slice(offset + id.length).startsWith('[]')
            return aliased.includes('|') && nextIsArray ? `(${aliased})` : aliased
          }
          const iface = srcInterfaces.get(id)
          if (iface && !id.endsWith('Props')) {
            const fields = iface.members
              .map((f) => `${f.name}${f.required ? '' : '?'}: ${f.type}`)
              .join('; ')
            return `{ ${fields} }`
          }
          return id
        })
      }
      out = out
        .replace(/\bReact\./g, '')
        .replace(/^Exclude<([^,]+),\s*null>$/, (_, union: string) =>
          union
            .replace(/^\(|\)$/g, '')
            .split('|')
            .map((s) => s.trim())
            .filter((s) => s !== 'null')
            .join(' | '),
        )
        .replace(/ReadonlyArray<(.+)>$/g, (_, inner: string) => {
          const clean = inner.trim()
          return clean.includes('|') && !clean.startsWith('(')
            ? `readonly (${clean})[]`
            : `readonly ${clean}[]`
        })
        .replace(/Array<([^>]+)>/g, (_, inner: string) => {
          const clean = inner.trim()
          return clean.includes('|') && !clean.startsWith('(') ? `(${clean})[]` : `${clean}[]`
        })
        .replace(/^\(([^()[\]]+)\)$/, '$1')
        .replace(/^T \(string\)$/, 'T')
        .replace(/\s+/g, ' ')
        .trim()
      return out
    }

    const docTables: Array<{
      file: string
      title: string
      extendsNote: string
      rows: ParsedDocRow[]
    }> = []

    for (const file of walkSourceFiles(join(repoRoot, 'docs/src/pages'))) {
      const code = readFileSync(file, 'utf8')
      const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)
      const rowArrays = new Map<string, ParsedDocRow[]>()

      const collectRows = (node: ts.Node) => {
        if (
          ts.isVariableDeclaration(node) &&
          node.initializer &&
          ts.isArrayLiteralExpression(node.initializer)
        ) {
          const rows: ParsedDocRow[] = []
          for (const el of node.initializer.elements) {
            if (!ts.isObjectLiteralExpression(el)) continue
            let name = ''
            let type = ''
            let defVal: string | undefined
            let required = false
            for (const prop of el.properties) {
              if (!ts.isPropertyAssignment(prop)) continue
              const key = prop.name.getText(sf)
              const val = prop.initializer
              const strVal =
                ts.isStringLiteral(val) || ts.isNoSubstitutionTemplateLiteral(val)
                  ? val.text
                  : val.getText(sf)
              if (key === 'name') name = strVal
              if (key === 'type') type = strVal
              if (key === 'default') defVal = strVal
              if (key === 'required') required = val.getText(sf) === 'true'
            }
            if (name) rows.push({ name, type, default: defVal, required })
          }
          if (rows.length > 0) rowArrays.set(node.name.getText(sf), rows)
        }
        ts.forEachChild(node, collectRows)
      }
      collectRows(sf)

      const collectTables = (node: ts.Node) => {
        if (ts.isJsxSelfClosingElement(node) && node.tagName.getText(sf) === 'PropsTable') {
          let title = ''
          let extendsNote = ''
          let rowsVar = ''
          for (const attr of node.attributes.properties) {
            if (!ts.isJsxAttribute(attr) || !attr.initializer) continue
            const key = attr.name.getText(sf)
            const val = attr.initializer
            if (key === 'title' && ts.isStringLiteral(val)) title = val.text
            if (key === 'extendsNote' && ts.isStringLiteral(val)) extendsNote = val.text
            if (key === 'rows' && ts.isJsxExpression(val) && val.expression) {
              rowsVar = val.expression.getText(sf)
            }
          }
          docTables.push({
            file,
            title,
            extendsNote,
            rows: rowArrays.get(rowsVar) ?? [],
          })
        }
        ts.forEachChild(node, collectTables)
      }
      collectTables(sf)
    }

    // 1. Every exported *Props + ConfirmOptions + ToastOptions must have a matching PropsTable
    const requiredPrimaryIfaces = [...srcInterfaces.keys()].filter(
      (n) => n.endsWith('Props') || n === 'ConfirmOptions' || n === 'ToastOptions',
    )
    expect(requiredPrimaryIfaces.length).toBeGreaterThanOrEqual(45)

    for (const iface of requiredPrimaryIfaces) {
      const matcher = new RegExp(`\\b${iface}\\b`)
      expect(
        docTables.some((t) => matcher.test(t.title)),
        `Missing PropsTable for ${iface}`,
      ).toBe(true)
    }

    // 2. Validate every PropsTable against its primary src interface
    let verifiedTables = 0
    for (const table of docTables) {
      const candidates = [...srcInterfaces.keys()]
        .map((name) => ({ name, idx: table.title.search(new RegExp(`\\b${name}\\b`)) }))
        .filter((x) => x.idx >= 0)
        .sort((a, b) => a.idx - b.idx)

      const primary = candidates[0]?.name
      if (!primary) continue
      verifiedTables += 1

      const info = srcInterfaces.get(primary)!
      const compName = primary.replace(/Props$/, '')
      const defs = srcDefaults.get(compName)
      const fRef = srcForwardRefs.get(compName)

      if (info.heritage) {
        expect(table.extendsNote, `Missing extendsNote for ${primary}`).not.toBe('')
        const htmlMatch = info.heritage.match(/HTML\w*Element/)
        if (htmlMatch) {
          expect(table.extendsNote, `HTML base mismatch for ${primary}`).toContain(htmlMatch[0])
        }
        if (info.heritage.includes('Omit<')) {
          expect(table.extendsNote, `Missing Omit<...> note for ${primary}`).toContain('Omit<')
        }
      }
      if (fRef) {
        expect(table.extendsNote, `Missing ref forwarding note for ${primary}`).toContain('ref')
      }

      for (const member of info.members) {
        const row = table.rows.find((r) =>
          r.name
            .split('/')
            .map((s) => s.trim())
            .includes(member.name),
        )
        expect(row, `Missing prop ${primary}.${member.name}`).toBeDefined()
        expect(row!.required, `Required mismatch on ${primary}.${member.name}`).toBe(
          member.required,
        )

        const rowNames = row!.name.split('/').map((s) => s.trim())
        const nameIdx = rowNames.indexOf(member.name)
        const docTypeParts = row!.type.split(' / ').map((s) => s.trim())
        const rawDocType = docTypeParts.length === rowNames.length ? docTypeParts[nameIdx] : row!.type

        expect(
          canonicalizeType(rawDocType),
          `Type signature mismatch on ${primary}.${member.name}`,
        ).toBe(canonicalizeType(member.type))

        const srcDef = defs?.[member.name]
        if (srcDef !== undefined) {
          let docDef = row!.default
          if (rowNames.length > 1 && docDef) {
            if (docDef.includes(`${member.name}:`)) {
              docDef = docDef.replace(`${member.name}:`, '').trim()
            } else if (docDef.includes(' / ')) {
              docDef = docDef.split(' / ')[nameIdx]?.trim()
            }
          }
          const normalizedDocDef = docDef === 'min (0)' ? 'min' : docDef
          expect(normalizedDocDef, `Default mismatch on ${primary}.${member.name}`).toBe(srcDef)
        }
      }

      // Every parameter destructuring default (including overridden native attrs like type / aria-label) must be documented
      if (defs) {
        for (const [defProp, defVal] of Object.entries(defs)) {
          const row = table.rows.find((r) =>
            r.name
              .split('/')
              .map((s) => s.trim())
              .includes(defProp),
          )
          expect(
            row,
            `Undocumented runtime default ${primary}.${defProp} = ${defVal}`,
          ).toBeDefined()
        }
      }
    }

    expect(verifiedTables).toBeGreaterThanOrEqual(60)
  })

  it('keeps copyable <Demo code> snippets aligned with live tabIndex keyboard focusability', () => {
    const repoRoot = resolve(__dirname, '../..')
    for (const file of walkSourceFiles(join(repoRoot, 'docs/src/pages'))) {
      const code = readFileSync(file, 'utf8')
      const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)
      const visit = (node: ts.Node) => {
        if (ts.isJsxElement(node) && node.openingElement.tagName.getText(sf) === 'Demo') {
          let codeSnippet = ''
          for (const attr of node.openingElement.attributes.properties) {
            if (ts.isJsxAttribute(attr) && attr.name.getText(sf) === 'code' && attr.initializer) {
              codeSnippet = attr.initializer.getText(sf)
            }
          }
          const liveBody = node.children.map((c) => c.getText(sf)).join('\n')
          if (codeSnippet && liveBody.includes('tabIndex={0}')) {
            expect(
              codeSnippet,
              `Demo in ${file} renders tabIndex={0} live but omitted it in copyable code`,
            ).toContain('tabIndex={0}')
          }
        }
        ts.forEachChild(node, visit)
      }
      visit(sf)
    }
  })

  it('enforces documented runtime contracts: CommandPalette callback order, ContextMenu Shift+F10 center, Tag button isolation & Select FormData', async () => {
    const user = userEvent.setup()

    // 1. CommandPalette calls onClose() strictly BEFORE item.onSelect()
    const callOrder: string[] = []
    const cmdView = render(
      <CommandPalette
        open
        onClose={() => callOrder.push('onClose')}
        commands={[
          {
            id: 'deploy',
            label: '直推 S3 产物',
            onSelect: () => callOrder.push('onSelect'),
          },
        ]}
      />,
    )
    const cmdInput = screen.getByRole('combobox')
    fireEvent.keyDown(cmdInput, { key: 'Enter' })
    expect(callOrder).toEqual(['onClose', 'onSelect'])
    cmdView.unmount()

    // 2. ContextMenu Shift+F10 opens at focused target element center and runs close -> onSelect
    const ctxOrder: string[] = []
    const ctxView = render(
      <ContextMenu
        items={[
          {
            id: 'approve',
            label: '一校通过',
            onSelect: () => ctxOrder.push('onSelect'),
          },
        ]}
      >
        <div tabIndex={0} data-testid="proof-target">
          校样段落
        </div>
      </ContextMenu>,
    )
    const target = screen.getByTestId('proof-target')
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 120,
      width: 240,
      height: 80,
      right: 340,
      bottom: 200,
      x: 100,
      y: 120,
      toJSON: () => ({}),
    })
    target.focus()
    fireEvent.keyDown(target, { key: 'F10', shiftKey: true })
    const menu = screen.getByRole('menu', { name: '右键菜单' })
    expect(menu.style.left).toBe('220px')
    expect(menu.style.top).toBe('160px')
    fireEvent.keyDown(document, { key: 'Enter' })
    expect(ctxOrder).toEqual(['onSelect'])
    expect(screen.queryByRole('menu', { name: '右键菜单' })).toBeNull()
    ctxView.unmount()

    // 3. Tag sibling buttons: zero nested interactive roles, close Enter/Space isolated from select
    const onTagSelect = vi.fn()
    const onTagClose = vi.fn()
    const tagView = render(
      <Tag data-testid="tag-root" selected onSelect={onTagSelect} onClose={onTagClose}>
        筛选胶囊
      </Tag>,
    )
    expect(screen.getByTestId('tag-root')).not.toHaveAttribute('role')
    const closeBtn = screen.getByRole('button', { name: '移除标签' })
    closeBtn.focus()
    await user.keyboard('{Enter}')
    expect(onTagClose).toHaveBeenCalledTimes(1)
    expect(onTagSelect).not.toHaveBeenCalled()
    tagView.unmount()

    // 4. Select hidden FormData synchronization & CJK Avatar / Breadcrumb / CodeBlock / Confirm / Progress contracts
    const formView = render(
      <form data-testid="sel-form">
        <Select
          name="region"
          defaultValue="cn"
          clearable
          options={[{ value: 'cn', label: '中国大陆' }]}
        />
      </form>,
    )
    const form = screen.getByTestId('sel-form') as HTMLFormElement
    expect(new FormData(form).get('region')).toBe('cn')
    formView.unmount()

    expect(getAvatarInitials('林知微')).toBe('林')
    expect(getAvatarInitials('沈清秋')).toBe('沈')
    expect(getAvatarInitials('Ada Lovelace')).toBe('AL')

    const miscView = render(
      <div>
        <Breadcrumb items={[{ label: '首页', href: '#/' }, { label: '当前页' }]} />
        <CodeBlock code="const x = 1" />
        <Progress value={40} max={80} />
        <ConfirmViewport />
      </div>,
    )
    expect(miscView.container.querySelector('.vl-breadcrumb__sep svg')).not.toBeNull()
    expect(screen.getByRole('button', { name: '复制' })).toBeInTheDocument()
    const bar = screen.getByRole('progressbar')
    expect(bar).toHaveAttribute('aria-valuemax', '100')
    expect(bar).toHaveAttribute('aria-valuenow', '50')

    let settled: boolean | null = null
    act(() => {
      void confirm({ title: '确认归档？' }).then((ok) => {
        settled = ok
      })
    })
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
    fireEvent.click(screen.getByRole('button', { name: '取消' }))
    await vi.waitFor(() => expect(settled).toBe(false))
    miscView.unmount()
  })
})
