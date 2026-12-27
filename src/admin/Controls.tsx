import { useState } from 'react'
import { Icon } from '../Icon'
import { Dialog } from '../Dialog'
import { addDays, presetLabels, presetRange, type Preset, type DateRange } from './dates'
import type { Report } from './report'
import { reportCsv } from './export'

export type Selection = DateRange & { preset: Preset | 'custom' }
type RangeProps = { today: string, selected: Selection, apply: (selection: Selection) => void, close: () => void }

export function RangePicker({ today, selected, apply, close }: RangeProps) {
  const [draft, setDraft] = useState(selected)
  const min = addDays(today, -364)
  const error = !draft.start || !draft.end ? 'Select both dates.' :
    draft.start > draft.end ? 'The end date must be on or after the start date.' :
    draft.start < min || draft.end > today ? 'Choose dates within the last 365 days.' : ''
  return <Dialog className="dc-range" title="Date range" close={close}>
    <form onSubmit={event => {event.preventDefault(); if (!error) apply(draft)}}>
      <div className="dc-presets">
        {(Object.keys(presetLabels) as Preset[]).map(preset => <button key={preset} type="button"
          aria-pressed={draft.preset === preset} onClick={() => setDraft({preset, ...presetRange(preset, today)})}>
          {presetLabels[preset]}
        </button>)}
        <button type="button" aria-pressed={draft.preset === 'custom'} onClick={() => setDraft({...draft, preset:'custom'})}>Custom range</button>
      </div>
      <div className="dc-inputs">
        {(['start','end'] as const).map(key => <label key={key}>{key === 'start' ? 'From' : 'To'}
          <input type="date" value={draft[key]} required min={min} max={today}
            onChange={event => setDraft({...draft, preset:'custom', [key]: event.target.value})}/>
        </label>)}
      </div>
      {error ? <p role="alert">{error}</p> : <p>Dates include both days and use India Standard Time (IST).</p>}
      <div className="dc-actions">
        <button type="button" className="secondary" onClick={close}>Cancel</button>
        <button className="primary" disabled={!!error}>Apply</button>
      </div>
    </form>
  </Dialog>
}

export function Guide({ close }: {close: () => void}) {
  return <Dialog className="dc-guide" title="Metric guide" close={close}>
    <p>These sample reports use simulated activity, independent of the six orders in the storefront preview. No live traffic, accounts or payments are connected.</p>
    <dl>
      <dt>Reporting period</dt>
      <dd>Dates use India Standard Time. Changes compare with the same number of days immediately before your selection. “New” means the previous value was zero.</dd>
      <dt>Website visits and visitors</dt>
      <dd>Each visit is one session. A visitor can return several times. Page views count every page loaded. Product visits count sessions that viewed at least one product.</dd>
      <dt>Users with no orders</dt>
      <dd>Registered users who visited during the selected dates but placed no orders in that period. Guests are excluded. The Customers report also counts accounts that have never ordered by the end date.</dd>
      <dt>Customer types</dt>
      <dd>First-time buyers placed their first order during the period. Returning buyers also ordered before the start date. Each person counts once per reporting period or chart interval.</dd>
      <dt>Orders and gross sales</dt>
      <dd>Orders count all purchases placed, including later cancellations and returns. Gross sales add up the order values. Average order value divides gross sales by orders.</dd>
      <dt>Net sales and fulfilment</dt>
      <dd>Net sales exclude cancelled and returned orders. Cancellation rate uses all orders as the denominator. Return rate uses shipped orders. Status reflects the latest sample update for orders placed in the period.</dd>
      <dt>Conversion rate</dt>
      <dd>The percentage of visits that led to an order. For a product, only visits that viewed it count. The funnel shows each stage as a share of all visits.</dd>
    </dl>
  </Dialog>
}

export function Export({ current, previous }: { current:Report, previous:Report }) {
  function download() {
    const file = new Blob(['\uFEFF', reportCsv(current, previous)], {type:'text/csv;charset=utf-8'})
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download = 'dubee-sample-' + current.range.start + '-to-' + current.range.end + '.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  return <button className="dc-export" onClick={download} title="Download all reports for the selected dates">
    <Icon name="download" size={17}/>Export CSV
  </button>
}
