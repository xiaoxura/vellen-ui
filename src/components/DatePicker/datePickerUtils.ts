export type DatePickerMode = 'date' | 'month' | 'time'

export interface ParsedDate { year: number; month: number; day: number }
export interface ParsedMonth { year: number; month: number }
export interface ParsedTime { hour: number; minute: number }

export interface CalendarCell {
  dateStr: string
  year: number
  month: number
  day: number
  inCurrentMonth: boolean
}

export function pad2(n: number): string {
  return String(Math.trunc(n)).padStart(2, '0')
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

export function formatDateValue(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${pad2(month)}-${pad2(day)}`
}

export function formatMonthValue(year: number, month: number): string {
  return `${String(year).padStart(4, '0')}-${pad2(month)}`
}

export function formatTimeValue(hour: number, minute: number): string {
  return `${pad2(hour)}:${pad2(minute)}`
}

export function parseDateValue(value: string | null | undefined): ParsedDate | null {
  if (!value) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12) return null
  if (day < 1 || day > daysInMonth(year, month)) return null
  return { year, month, day }
}

export function parseMonthValue(value: string | null | undefined): ParsedMonth | null {
  if (!value) return null
  const match = /^(\d{4})-(\d{2})$/.exec(value.trim())
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  if (month < 1 || month > 12) return null
  return { year, month }
}

export function parseTimeValue(value: string | null | undefined): ParsedTime | null {
  if (!value) return null
  const match = /^(\d{2}):(\d{2})$/.exec(value.trim())
  if (!match) return null
  const hour = Number(match[1])
  const minute = Number(match[2])
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null
  return { hour, minute }
}

const STRICT_TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export function normalizeTimeInput(raw: string): string | null {
  const cleaned = raw.trim().replace('：', ':')
  if (!cleaned) return null
  const colonMatch = /^(\d{1,2}):(\d{1,2})$/.exec(cleaned)
  if (colonMatch) {
    const hour = Number(colonMatch[1])
    const minute = Number(colonMatch[2])
    return hour <= 23 && minute <= 59 ? formatTimeValue(hour, minute) : null
  }
  const compactMatch = /^(\d{2})(\d{2})$/.exec(cleaned)
  if (compactMatch) {
    const hour = Number(compactMatch[1])
    const minute = Number(compactMatch[2])
    return hour <= 23 && minute <= 59 ? formatTimeValue(hour, minute) : null
  }
  return null
}

export function resolveTimeDraftChange(raw: string): { nextDraft: string; emitValue?: string } {
  if (!raw.trim()) return { nextDraft: raw, emitValue: '' }
  if (STRICT_TIME_RE.test(raw)) return { nextDraft: raw, emitValue: raw }
  return { nextDraft: raw }
}

export function resolveTimeDraftCommit(
  draft: string,
  fallbackValue: string,
): { nextDraft: string; emitValue?: string } {
  if (!draft.trim()) return { nextDraft: '', emitValue: '' }
  const normalized = normalizeTimeInput(draft)
  return normalized ? { nextDraft: normalized, emitValue: normalized } : { nextDraft: fallbackValue }
}

export function resolveTimePickerBase(draft: string, fallbackValue: string): ParsedTime | null {
  if (!draft.trim()) return null
  const normalized = STRICT_TIME_RE.test(draft.trim()) ? draft.trim() : normalizeTimeInput(draft)
  return parseTimeValue(normalized) ?? parseTimeValue(fallbackValue)
}

export function shiftMonth(year: number, month: number, delta: number): ParsedMonth {
  const zeroBased = year * 12 + (month - 1) + delta
  return { year: Math.floor(zeroBased / 12), month: ((zeroBased % 12) + 12) % 12 + 1 }
}

export function shiftDateValue(dateStr: string, deltaDays: number): ParsedDate & { dateStr: string } | null {
  const parsed = parseDateValue(dateStr)
  if (!parsed) return null
  const d = new Date(parsed.year, parsed.month - 1, parsed.day + deltaDays)
  const year = d.getFullYear()
  const month = d.getMonth() + 1
  const day = d.getDate()
  return { year, month, day, dateStr: formatDateValue(year, month, day) }
}

export function resolveCalendarArrowDelta(key: string): number {
  if (key === 'ArrowLeft') return -1
  if (key === 'ArrowRight') return 1
  if (key === 'ArrowUp') return -7
  if (key === 'ArrowDown') return 7
  return 0
}

export function buildCalendarGrid(year: number, month: number): CalendarCell[] {
  const firstDow = new Date(year, month - 1, 1).getDay()
  const leadingCount = (firstDow + 6) % 7
  const currentDays = daysInMonth(year, month)
  const prev = shiftMonth(year, month, -1)
  const prevDays = daysInMonth(prev.year, prev.month)
  const next = shiftMonth(year, month, 1)
  const cells: CalendarCell[] = []

  for (let i = leadingCount - 1; i >= 0; i -= 1) {
    const day = prevDays - i
    cells.push({
      dateStr: formatDateValue(prev.year, prev.month, day),
      year: prev.year,
      month: prev.month,
      day,
      inCurrentMonth: false,
    })
  }
  for (let day = 1; day <= currentDays; day += 1) {
    cells.push({
      dateStr: formatDateValue(year, month, day),
      year,
      month,
      day,
      inCurrentMonth: true,
    })
  }
  let nextDay = 1
  while (cells.length < 42) {
    cells.push({
      dateStr: formatDateValue(next.year, next.month, nextDay),
      year: next.year,
      month: next.month,
      day: nextDay,
      inCurrentMonth: false,
    })
    nextDay += 1
  }
  return cells
}

export function isDateInRange(dateStr: string, min?: string, max?: string): boolean {
  if (!parseDateValue(dateStr)) return false
  if (min && parseDateValue(min) && dateStr < min) return false
  if (max && parseDateValue(max) && dateStr > max) return false
  return true
}

export function isMonthInRange(monthStr: string, min?: string, max?: string): boolean {
  if (!parseMonthValue(monthStr)) return false
  if (min && parseMonthValue(min) && monthStr < min) return false
  if (max && parseMonthValue(max) && monthStr > max) return false
  return true
}

export function getTodayDateStr(now: Date = new Date()): string {
  return formatDateValue(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

export function getCurrentMonthStr(now: Date = new Date()): string {
  return formatMonthValue(now.getFullYear(), now.getMonth() + 1)
}
