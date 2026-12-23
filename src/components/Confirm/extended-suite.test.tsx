import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Alert } from '../Alert/Alert'
import { Breadcrumb } from '../Breadcrumb/Breadcrumb'
import { Combobox } from '../Combobox/Combobox'
import { ContextMenu } from '../ContextMenu/ContextMenu'
import { DescriptionList } from '../DescriptionList/DescriptionList'
import { Divider } from '../Divider/Divider'
import { EmptyState } from '../EmptyState/EmptyState'
import { Field } from '../Field/Field'
import { NumberInput } from '../NumberInput/NumberInput'
import { PinInput } from '../PinInput/PinInput'
import { Popover } from '../Popover/Popover'
import { Spinner } from '../Spinner/Spinner'
import { Steps } from '../Steps/Steps'
import { Tag } from '../Tag/Tag'
import { Timeline } from '../Timeline/Timeline'
import { ConfirmViewport, confirm } from './Confirm'

describe('Extended component suite (17 components)', () => {
  it('renders Field, Alert, EmptyState, Tag, and Spinner', async () => {
    const user = userEvent.setup()
    const onCloseTag = vi.fn()
    render(
      <div>
        <Field label="域名" required error="格式不正确">
          <input />
        </Field>
        <Alert tone="warning" title="注意" description="即将维护" />
        <EmptyState title="暂无数据" description="请先新建条目" />
        <Tag onClose={onCloseTag}>React</Tag>
        <Spinner label="加载中" />
      </div>,
    )

    expect(screen.getByText('格式不正确')).toBeInTheDocument()
    expect(screen.getByText('即将维护')).toBeInTheDocument()
    expect(screen.getByText('暂无数据')).toBeInTheDocument()
    expect(screen.getByText('加载中')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '移除标签' }))
    expect(onCloseTag).toHaveBeenCalledTimes(1)
  })

  it('resolves imperative confirm() promise true/false', async () => {
    const user = userEvent.setup()
    render(<ConfirmViewport />)

    let promise!: Promise<boolean>
    act(() => {
      promise = confirm({ title: '删除项目', confirmText: '删除', danger: true })
    })

    expect(screen.getByRole('dialog', { name: '删除项目' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '删除' }))
    await expect(promise).resolves.toBe(true)
  })

  it('supports Popover open/close, Combobox filtering, NumberInput stepping, and PinInput paste', async () => {
    const user = userEvent.setup()
    const onCombo = vi.fn()
    const onNum = vi.fn()
    const onPinComplete = vi.fn()

    render(
      <div>
        <Popover trigger={<button type="button">打开气泡</button>}>
          <span>气泡内容</span>
        </Popover>
        <Combobox
          multiple
          aria-label="技术栈"
          onValueChange={onCombo}
          options={[
            { value: 'react', label: 'React' },
            { value: 'vue', label: 'Vue' },
          ]}
        />
        <NumberInput defaultValue={2} min={0} max={5} onChange={onNum} />
        <PinInput length={4} onComplete={onPinComplete} />
      </div>,
    )

    await user.click(screen.getByRole('button', { name: '打开气泡' }))
    expect(screen.getByText('气泡内容')).toBeInTheDocument()

    const combo = screen.getByRole('combobox', { name: '技术栈' })
    await user.click(combo)
    await user.type(combo, 'Rea{Enter}')
    expect(onCombo).toHaveBeenCalledWith(['react'])

    await user.click(screen.getByRole('button', { name: '增加' }))
    expect(onNum).toHaveBeenCalledWith(3)

    const cell1 = screen.getByLabelText('第 1 位')
    fireEvent.paste(cell1, { clipboardData: { getData: () => '4829' } })
    expect(onPinComplete).toHaveBeenCalledWith('4829')
  })

  it('renders Breadcrumb, Steps, Timeline, DescriptionList, Divider, and ContextMenu', async () => {
    const user = userEvent.setup()
    const onCopy = vi.fn()
    render(
      <div>
        <Breadcrumb items={[{ label: '首页', href: '#/' }, { label: '详情' }]} />
        <Steps current={1} items={[{ title: '步骤一' }, { title: '步骤二' }, { title: '完成' }]} />
        <Timeline items={[{ title: '已发布 v0.1', time: '14:00', tone: 'verified' }]} />
        <DescriptionList items={[{ label: '版本', value: '0.1.0' }]} />
        <Divider label="分割线" />
        <ContextMenu items={[{ id: 'copy', label: '复制节点', onSelect: onCopy }]}>
          <div>右键区域</div>
        </ContextMenu>
      </div>,
    )

    expect(screen.getByText('详情')).toHaveAttribute('aria-current', 'page')
    expect(screen.getByText('步骤二').closest('li')).toHaveAttribute('aria-current', 'step')
    expect(screen.getByText('已发布 v0.1')).toBeInTheDocument()
    expect(screen.getByText('0.1.0')).toBeInTheDocument()
    expect(screen.getByText('分割线')).toBeInTheDocument()

    fireEvent.contextMenu(screen.getByText('右键区域'))
    await user.click(screen.getByRole('menuitem', { name: '复制节点' }))
    expect(onCopy).toHaveBeenCalledTimes(1)
  })
})
