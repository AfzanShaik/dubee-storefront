export type DateRange = { start: string, end: string }
export const presetLabels = {
  today: 'Today', yesterday: 'Yesterday', week: 'Last 7 days', month: 'Last 30 days', quarter: 'Last 90 days',
  current: 'This month', previous: 'Last month', year: 'Last 365 days',
}
export type Preset = keyof typeof presetLabels

const dayMs = 86400000
// Calendar keys use IST, with UTC arithmetic on the resulting date-only strings.
export const indiaToday = (now = Date.now()) => new Date(now + 330 * 60000).toISOString().slice(0,10)
export const addDays = (day: string, count: number) => new Date(Date.parse(day) + count * dayMs).toISOString().slice(0,10)
export const dayCount = ({start, end}: DateRange) => (Date.parse(end) - Date.parse(start)) / dayMs + 1
export const comparisonRange = (range: DateRange) => ({ start: addDays(range.start, -dayCount(range)), end: addDays(range.start, -1) })

export function presetRange(id: Preset, today: string): DateRange {
  const first = today.slice(0,8) + '01'
  if (id === 'current') return {start: first, end: today}
  if (id === 'previous') {
    const end = addDays(first, -1)
    return {start: end.slice(0,8) + '01', end}
  }
  const end = id === 'yesterday' ? addDays(today, -1) : today
  const length = { today: 1, yesterday: 1, week: 7, month: 30, quarter: 90, year: 365 }[id]
  return {start: addDays(end, 1 - length), end}
}

const dayFormat = new Intl.DateTimeFormat('en-GB', { day:'numeric', month:'short', timeZone:'UTC' })
export const shortDate = (key: string) => dayFormat.format(new Date(key))
export function dateLabel({start, end}: DateRange) {
  const full = (day: string) => shortDate(day) + ' ' + day.slice(0,4)
  if (start === end) return full(end)
  return (start.slice(0,4) === end.slice(0,4) ? shortDate(start) : full(start)) + ' – ' + full(end)
}
