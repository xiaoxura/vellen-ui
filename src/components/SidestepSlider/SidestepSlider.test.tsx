import { fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { SidestepSlider } from './SidestepSlider'
import {
  computeFillRightRadius,
  computeGlyphPose,
  computeHandleClearance,
  computeHandleGeometry,
  computeInteriorStops,
  computeLayout,
  computeOvershootStretch,
  createSpring,
  estimateGlyphMetrics,
  formatSidestepValue,
  isSpringActive,
  sendSpring,
  snapSidestepValue,
  stepSpring,
  syncWordSprings,
  updateSidestepStates,
  type WordSpringTrack,
} from './sidestepPhysics'

function mockTrackRect(el: HTMLElement, width = 320, height = 56) {
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    right: width,
    bottom: height,
    width,
    height,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  })
}

function dispatchPointer(el: HTMLElement, type: 'pointerdown' | 'pointermove' | 'pointerup', clientX: number) {
  const ev = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, clientX })
  fireEvent(el, ev)
}

describe('sidestepPhysics', () => {
  it('converges critically damped spring with optional stagger delay', () => {
    const s = createSpring(0, 22)
    sendSpring(s, 1, 0.05)
    expect(isSpringActive(s)).toBe(true)

    // Still waiting during delay window
    stepSpring(s, 0.03)
    expect(s.x).toBe(0)
    expect(s.next).toBe(1)

    // Cross delay threshold and advance toward 1
    stepSpring(s, 0.04)
    expect(s.next).toBeNull()
    expect(s.x).toBeGreaterThan(0)
    expect(s.x).toBeLessThan(1)

    // Settle completely
    for (let i = 0; i < 60; i += 1) stepSpring(s, 0.016)
    expect(s.x).toBe(1)
    expect(s.v).toBe(0)
    expect(isSpringActive(s)).toBe(false)
  })

  it('triggers label sidestep when handle enters label zone and value sidestep near max', () => {
    const labelTrack: WordSpringTrack = { glyphs: [], wide: 0, springs: [], away: false }
    const valueTrack: WordSpringTrack = { glyphs: [], wide: 0, springs: [], away: false }
    const lm = estimateGlyphMetrics('Brightness', 18)
    const vm = estimateGlyphMetrics('60%', 18)
    syncWordSprings(labelTrack, lm.glyphs, lm.wide, 22)
    syncWordSprings(valueTrack, vm.glyphs, vm.wide, 22)

    // Mid-range: both words stay home
    const midLayout = computeLayout({
      width: 400,
      overX: 0,
      heightX: 64,
      roundnessX: 50,
      thickX: 4,
      gapX: 14,
      textSizeX: 18,
      atX: 0.55,
      labelWide: lm.wide,
      valueWide: vm.wide,
    })
    updateSidestepStates(midLayout, labelTrack, valueTrack, true, 0, 1, 11)
    expect(labelTrack.away).toBe(false)
    expect(valueTrack.away).toBe(false)

    // Near left end: label sidesteps to the right of the fill edge
    const leftLayout = computeLayout({
      width: 400,
      overX: 0,
      heightX: 64,
      roundnessX: 50,
      thickX: 4,
      gapX: 14,
      textSizeX: 18,
      atX: 0.08,
      labelWide: lm.wide,
      valueWide: vm.wide,
    })
    updateSidestepStates(leftLayout, labelTrack, valueTrack, true, 0, 1, 11)
    expect(labelTrack.away).toBe(true)
    expect(valueTrack.away).toBe(false)
    expect(leftLayout.labelAway).toBeGreaterThan(leftLayout.labelHome)

    // Return to middle then near right end: label returns home, value sidesteps left of handle
    updateSidestepStates(midLayout, labelTrack, valueTrack, true, 0, 1, 11)
    expect(labelTrack.away).toBe(false)

    const rightLayout = computeLayout({
      width: 400,
      overX: 0,
      heightX: 64,
      roundnessX: 50,
      thickX: 4,
      gapX: 14,
      textSizeX: 18,
      atX: 0.94,
      labelWide: lm.wide,
      valueWide: vm.wide,
    })
    updateSidestepStates(rightLayout, labelTrack, valueTrack, true, 0, 1, 11)
    expect(valueTrack.away).toBe(true)
    expect(rightLayout.valueAway).toBeLessThan(rightLayout.valueHome)
  })

  it('computes slide, hop, roll glyph poses, handle ducking geometry, stops, and rubber-band stretch', () => {
    const slide = computeGlyphPose(50, 0.5, 1, 'slide', 80, 24)
    expect(slide).toEqual({ x: 50, y: 0, rotateRad: 0, scale: 1 })

    const hop = computeGlyphPose(50, 0.5, 1, 'hop', 80, 24)
    expect(hop.y).toBeLessThan(0)
    expect(hop.rotateRad).toBe(0)

    const roll = computeGlyphPose(50, 0.5, -1, 'roll', 80, 24)
    expect(roll.rotateRad).toBeCloseTo(-Math.PI, 4)
    expect(roll.scale).toBeCloseTo(0.86, 3)

    const layout = computeLayout({
      width: 320,
      overX: 0,
      heightX: 64,
      roundnessX: 50,
      thickX: 4,
      gapX: 12,
      textSizeX: 16,
      atX: 0.5,
      labelWide: 60,
      valueWide: 32,
    })
    const restHandle = computeHandleGeometry(layout, 0, 0, 0, 0)
    const duckHandle = computeHandleGeometry(layout, 1, 0, 1, 0.8)
    expect(duckHandle.top).toBeGreaterThan(restHandle.top)
    expect(duckHandle.height).toBeLessThan(restHandle.height)
    expect(duckHandle.width).toBeGreaterThan(restHandle.width)

    expect(computeFillRightRadius(layout)).toBeGreaterThan(0)
    expect(computeInteriorStops(0, 100, 25)).toEqual([0.25, 0.5, 0.75])
    expect(computeOvershootStretch(90)).toBeGreaterThan(5)
    expect(computeOvershootStretch(-90)).toBeLessThan(-5)
    expect(snapSidestepValue(37.4, 0, 100, 5)).toBe(35)
    expect(formatSidestepValue(-12.5, 0.5, '°')).toBe('−12.5°')

    const emptyLabel: WordSpringTrack = { glyphs: [], wide: 0, springs: [], away: false }
    const emptyVal: WordSpringTrack = { glyphs: [], wide: 0, springs: [], away: false }
    expect(computeHandleClearance(layout, emptyLabel, emptyVal, 'slide')).toEqual({
      minClear: Infinity,
      crossing: false,
    })
  })
})

describe('SidestepSlider component', () => {
  it('renders ARIA slider semantics, forwards ref, passes through attributes, and syncs hidden form input', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <form data-testid="f">
        <SidestepSlider
          ref={ref}
          label="屏幕亮度"
          unit="%"
          name="brightness"
          defaultValue={60}
          data-testid="sidestep"
          data-custom="ok"
        />
      </form>,
    )

    const slider = screen.getByRole('slider', { name: '屏幕亮度' })
    expect(ref.current).toBe(slider)
    expect(slider).toHaveAttribute('data-testid', 'sidestep')
    expect(slider).toHaveAttribute('data-custom', 'ok')
    expect(slider).toHaveAttribute('aria-valuemin', '0')
    expect(slider).toHaveAttribute('aria-valuemax', '100')
    expect(slider).toHaveAttribute('aria-valuenow', '60')
    expect(slider).toHaveAttribute('aria-valuetext', '60%')

    const formData = new FormData(screen.getByTestId('f') as HTMLFormElement)
    expect(formData.get('brightness')).toBe('60')
  })

  it('supports keyboard stepping, Shift x10, PageUp/PageDown, Home/End, and direct numeric input', () => {
    const onChange = vi.fn()
    const onCommit = vi.fn()
    render(
      <SidestepSlider
        label="音量"
        unit="%"
        min={0}
        max={100}
        step={2}
        defaultValue={50}
        onChange={onChange}
        onValueCommit={onCommit}
      />,
    )

    const slider = screen.getByRole('slider', { name: '音量' })
    slider.focus()

    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    expect(slider).toHaveAttribute('aria-valuenow', '52')

    fireEvent.keyDown(slider, { key: 'ArrowLeft', shiftKey: true })
    expect(slider).toHaveAttribute('aria-valuenow', '32')

    fireEvent.keyDown(slider, { key: 'PageUp' })
    expect(slider).toHaveAttribute('aria-valuenow', '52')

    fireEvent.keyDown(slider, { key: 'End' })
    expect(slider).toHaveAttribute('aria-valuenow', '100')

    fireEvent.keyDown(slider, { key: 'Home' })
    expect(slider).toHaveAttribute('aria-valuenow', '0')

    // Direct numeric entry while focused: type "7" then "6" -> 76
    fireEvent.keyDown(slider, { key: '7' })
    expect(slider).toHaveAttribute('aria-valuenow', '8') // snapped to step=2
    fireEvent.keyDown(slider, { key: '6' })
    expect(slider).toHaveAttribute('aria-valuenow', '76')
    expect(onChange).toHaveBeenLastCalledWith(76)
    expect(onCommit).toHaveBeenLastCalledWith(76)
  })

  it('supports controlled mode, pointer drag, Escape drag cancel, and double-click reset', () => {
    const onChange = vi.fn()
    const onCommit = vi.fn()
    const view = render(
      <div data-vl-motion="reduced">
        <SidestepSlider
          label="曝光"
          unit="%"
          min={0}
          max={100}
          defaultValue={60}
          resetValue={50}
          onChange={onChange}
          onValueCommit={onCommit}
        />
      </div>,
    )

    const slider = screen.getByRole('slider', { name: '曝光' })
    mockTrackRect(slider, 320, 56)

    // Drag to right side (~80%)
    dispatchPointer(slider, 'pointerdown', 256)
    expect(slider).toHaveAttribute('data-dragging', 'true')
    dispatchPointer(slider, 'pointermove', 280)
    dispatchPointer(slider, 'pointerup', 280)
    expect(slider).not.toHaveAttribute('data-dragging')
    const afterDrag = Number(slider.getAttribute('aria-valuenow'))
    expect(afterDrag).toBeGreaterThan(80)
    expect(onCommit).toHaveBeenLastCalledWith(afterDrag)

    // Start a drag then press Escape to revert
    dispatchPointer(slider, 'pointerdown', 60)
    expect(Number(slider.getAttribute('aria-valuenow'))).toBeLessThan(30)
    fireEvent.keyDown(slider, { key: 'Escape' })
    expect(Number(slider.getAttribute('aria-valuenow'))).toBe(afterDrag)
    expect(slider).not.toHaveAttribute('data-dragging')

    // Double-click at same spot to reset to resetValue (50)
    dispatchPointer(slider, 'pointerdown', 160)
    dispatchPointer(slider, 'pointerup', 160)
    dispatchPointer(slider, 'pointerdown', 162)
    dispatchPointer(slider, 'pointerup', 162)
    expect(slider).toHaveAttribute('aria-valuenow', '50')

    // Controlled mode does not mutate internal value unless parent updates prop
    view.rerender(
      <div data-vl-motion="reduced">
        <SidestepSlider label="受控" value={30} onChange={onChange} />
      </div>,
    )
    const controlled = screen.getByRole('slider', { name: '受控' })
    fireEvent.keyDown(controlled, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith(31)
    expect(controlled).toHaveAttribute('aria-valuenow', '30')
  })

  it('blocks all pointer and keyboard interactions when disabled', () => {
    const onChange = vi.fn()
    render(<SidestepSlider label="已锁定" defaultValue={40} disabled onChange={onChange} />)

    const slider = screen.getByRole('slider', { name: '已锁定' })
    expect(slider).toHaveAttribute('aria-disabled', 'true')
    expect(slider).toHaveAttribute('tabindex', '-1')

    fireEvent.pointerDown(slider, { pointerId: 1, button: 0, clientX: 200 })
    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    fireEvent.keyDown(slider, { key: '9' })
    expect(onChange).not.toHaveBeenCalled()
    expect(slider).toHaveAttribute('aria-valuenow', '40')
  })

  it('renders interior stop dots when step spacing is discrete and supports custom formatValue', () => {
    const { container } = render(
      <SidestepSlider
        label="倍速"
        min={0}
        max={100}
        step={25}
        defaultValue={50}
        formatValue={(v) => `${v} pts`}
      />,
    )

    const slider = screen.getByRole('slider', { name: '倍速' })
    expect(slider).toHaveAttribute('aria-valuetext', '50 pts')
    // 3 interior stops on track layer + 3 on fill layer = 6 stop elements
    expect(container.querySelectorAll('.vl-sidestep__stop')).toHaveLength(6)
  })
})
