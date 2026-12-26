import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { Accordion } from '../Accordion/Accordion'
import { Breadcrumb } from '../Breadcrumb/Breadcrumb'
import { CodeBlock } from '../CodeBlock/CodeBlock'
import { ColorPicker } from '../ColorPicker/ColorPicker'
import { Combobox } from '../Combobox/Combobox'
import { DatePicker } from '../DatePicker/DatePicker'
import { FileDrop } from '../FileDrop/FileDrop'
import { Row } from '../Group/Group'
import { NumberInput } from '../NumberInput/NumberInput'
import { Pagination } from '../Pagination/Pagination'
import { PinInput } from '../PinInput/PinInput'
import { Segmented } from '../Segmented/Segmented'
import { Select } from '../Select/Select'
import { RadioGroup } from '../Selection/Selection'
import { Slider } from '../Slider/Slider'
import { Steps } from '../Steps/Steps'
import { Tag } from '../Tag/Tag'
import { Tabs } from '../Tabs/Tabs'
import { Table } from './Table'

describe('Component ref forwarding, native HTML attributes & per-component CSS bundles', () => {
  it('forwards refs and passes through aria-label / data-testid across generic and interactive components', () => {
    interface RowItem {
      id: string
      label: string
    }

    const tableRef = createRef<HTMLTableElement>()
    const comboRef = createRef<HTMLInputElement>()
    const tabsRef = createRef<HTMLDivElement>()
    const segRef = createRef<HTMLDivElement>()
    const radioRef = createRef<HTMLDivElement>()
    const pinRef = createRef<HTMLDivElement>()
    const dropRef = createRef<HTMLDivElement>()
    const accRef = createRef<HTMLDivElement>()
    const pageRef = createRef<HTMLElement>()
    const stepsRef = createRef<HTMLOListElement>()
    const crumbRef = createRef<HTMLElement>()
    const codeRef = createRef<HTMLDivElement>()
    const tagRef = createRef<HTMLSpanElement>()
    const rowRef = createRef<HTMLDivElement>()
    const selectRef = createRef<HTMLButtonElement>()
    const dateRef = createRef<HTMLButtonElement>()
    const colorRef = createRef<HTMLButtonElement>()
    const numRef = createRef<HTMLInputElement>()
    const sliderRef = createRef<HTMLInputElement>()

    render(
      <div>
        <Table<RowItem>
          ref={tableRef}
          aria-label="构件主表"
          data-testid="tbl-pass"
          data={[{ id: '1', label: 'core' }]}
          rowKey={(r) => r.id}
          columns={[{ key: 'label', header: '名称', render: (r) => r.label }]}
        />
        <Combobox
          ref={comboRef}
          aria-label="标签检索"
          data-testid="combo-pass"
          options={[{ value: 'a', label: 'Alpha' }]}
        />
        <Tabs<'t1' | 't2'>
          ref={tabsRef}
          aria-label="文档分区"
          data-testid="tabs-pass"
          items={[
            { value: 't1', label: '一', content: 'C1' },
            { value: 't2', label: '二', content: 'C2' },
          ]}
        />
        <Segmented<'s1' | 's2'>
          ref={segRef}
          aria-label="密度分段"
          data-testid="seg-pass"
          options={[
            { value: 's1', label: '紧凑' },
            { value: 's2', label: '舒展' },
          ]}
        />
        <RadioGroup<'r1' | 'r2'>
          ref={radioRef}
          aria-label="通道选择"
          data-testid="radio-pass"
          options={[
            { value: 'r1', label: '稳定' },
            { value: 'r2', label: '预览' },
          ]}
        />
        <PinInput ref={pinRef} aria-label="安全码" data-testid="pin-pass" length={4} />
        <FileDrop ref={dropRef} aria-label="上传区" data-testid="drop-pass" />
        <Accordion
          ref={accRef}
          data-testid="acc-pass"
          items={[{ id: '1', title: '折叠项', content: '内容' }]}
        />
        <Pagination
          ref={pageRef}
          data-testid="page-pass"
          page={1}
          pageSize={10}
          total={25}
          onPageChange={() => {}}
        />
        <Steps ref={stepsRef} data-testid="steps-pass" items={[{ title: '第一步' }]} />
        <Breadcrumb ref={crumbRef} data-testid="crumb-pass" items={[{ label: '根' }]} />
        <CodeBlock ref={codeRef} data-testid="code-pass" code="const x = 1" />
        <Tag ref={tagRef} data-testid="tag-pass" onSelect={() => {}}>
          稳定版
        </Tag>
        <Row ref={rowRef} data-testid="row-pass" label="构建条目" onClick={() => {}} />
        <Select
          ref={selectRef}
          aria-label="下拉"
          data-extra="sel-ok"
          options={[{ value: '1', label: '一' }]}
        />
        <DatePicker ref={dateRef} aria-label="日期" data-extra="date-ok" value="" onChange={() => {}} />
        <ColorPicker
          ref={colorRef}
          aria-label="颜色"
          data-extra="color-ok"
          value="#0169CC"
          onChange={() => {}}
        />
        <NumberInput ref={numRef} aria-label="步进" data-extra="num-ok" defaultValue={3} />
        <Slider ref={sliderRef} aria-label="滑块" data-extra="slider-ok" defaultValue={40} />
      </div>,
    )

    expect(tableRef.current).toBe(screen.getByRole('table', { name: '构件主表' }))
    expect(screen.getByTestId('tbl-pass')).toBe(tableRef.current)

    expect(comboRef.current).toBe(screen.getByRole('combobox', { name: '标签检索' }))
    expect(screen.getByTestId('combo-pass')).toBe(comboRef.current)

    expect(tabsRef.current).toBe(screen.getByTestId('tabs-pass'))
    expect(screen.getByRole('tablist', { name: '文档分区' })).toBeInTheDocument()

    expect(segRef.current).toBe(screen.getByRole('radiogroup', { name: '密度分段' }))
    expect(screen.getByTestId('seg-pass')).toBe(segRef.current)

    expect(radioRef.current).toBe(screen.getByRole('radiogroup', { name: '通道选择' }))
    expect(screen.getByTestId('radio-pass')).toBe(radioRef.current)

    expect(pinRef.current).toBe(screen.getByRole('group', { name: '安全码' }))
    expect(dropRef.current).toBe(screen.getByTestId('drop-pass'))
    expect(screen.getByRole('button', { name: '上传区' })).toBeInTheDocument()

    expect(accRef.current).toBe(screen.getByTestId('acc-pass'))
    expect(pageRef.current).toBe(screen.getByTestId('page-pass'))
    expect(stepsRef.current).toBe(screen.getByTestId('steps-pass'))
    expect(crumbRef.current).toBe(screen.getByTestId('crumb-pass'))
    expect(codeRef.current).toBe(screen.getByTestId('code-pass'))
    expect(tagRef.current).toBe(screen.getByTestId('tag-pass'))
    expect(rowRef.current).toBe(screen.getByTestId('row-pass'))

    expect(selectRef.current).toHaveAttribute('data-extra', 'sel-ok')
    expect(dateRef.current).toHaveAttribute('data-extra', 'date-ok')
    expect(colorRef.current).toHaveAttribute('data-extra', 'color-ok')
    expect(numRef.current).toHaveAttribute('data-extra', 'num-ok')
    expect(sliderRef.current).toHaveAttribute('data-extra', 'slider-ok')
  })

  it('bundles required component CSS dependencies into standalone dist/styles/*.css entries without duplicating dist/styles.css', () => {
    const repoRoot = resolve(__dirname, '../../..')
    execFileSync(process.execPath, [resolve(repoRoot, 'scripts/build-styles.mjs')], {
      cwd: repoRoot,
    })

    const tableBundle = readFileSync(resolve(repoRoot, 'dist/styles/table.css'), 'utf8')
    expect(tableBundle).toContain('.vl-table')
    expect(tableBundle).toContain('.vl-checkbox-box')
    expect(tableBundle).toContain('.vl-check-field')

    const paginationBundle = readFileSync(resolve(repoRoot, 'dist/styles/pagination.css'), 'utf8')
    expect(paginationBundle).toContain('.vl-pagination')
    expect(paginationBundle).toContain('.vl-btn')
    expect(paginationBundle).toContain('.vl-select')

    const confirmBundle = readFileSync(resolve(repoRoot, 'dist/styles/confirm.css'), 'utf8')
    expect(confirmBundle).toContain('.vl-confirm__body')
    expect(confirmBundle).toContain('.vl-dialog-panel')
    expect(confirmBundle).toContain('.vl-btn')

    const contextMenuBundle = readFileSync(
      resolve(repoRoot, 'dist/styles/context-menu.css'),
      'utf8',
    )
    expect(contextMenuBundle).toContain('.vl-menu')

    const fullBundle = readFileSync(resolve(repoRoot, 'dist/styles.css'), 'utf8')
    const checkboxMatches = fullBundle.match(/\.vl-checkbox-box\s*\{/g) ?? []
    expect(checkboxMatches).toHaveLength(1)
  })
})
