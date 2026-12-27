import { useId, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Dialog } from './Dialog'
import { Icon } from './Icon'
import { historyWindow, indiaDate, periods, type Period } from './activity'
import type { SampleActivity } from './sampleActivity'
import { money } from './store'
import type { Product } from './types'

type History = ReturnType<typeof historyWindow>
type HistoryProps = { product: Product, changes: SampleActivity['prices'], business: boolean }

function height(price: number, { low, high }: History) {
  return high === low ? 50 : 90 - (price - low) / (high - low) * 80
}

function PriceLine({ history }: { history: History }) {
  const id = useId()
  const { prices } = history
  let path = 'M0 ' + height(prices[0], history)
  for (let i = 1; i < prices.length; i++) {
    if (prices[i] !== prices[i - 1]) {
      path += ' H' + (i * 100 / (prices.length - 1)) + ' V' + height(prices[i], history)
    }
  }
  path += ' H100'

  return <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="price-line">
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="currentColor" stopOpacity=".18"/>
        <stop offset="100%" stopColor="currentColor" stopOpacity=".015"/>
      </linearGradient>
    </defs>
    <path d={path + ' V100 H0 Z'} fill={'url(#' + id + ')'}/>
    <path d={path} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>
  </svg>
}

function DailyChart({ history, now }: { history: History, now: number }) {
  const { prices, low, high } = history
  const last = prices.length - 1
  const [selected, setSelected] = useState(last)
  const date = (index: number) => indiaDate(last - index, now)
  const selectedPrice = prices[selected]
  const dailyLabel = date(selected) + ' · ' + money(selectedPrice)
  const captionId = useId()

  function pickDay(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect()
    const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width))
    setSelected(Math.round(ratio * last))
  }

  function step(event: KeyboardEvent<HTMLDivElement>) {
    const keys: Record<string, number> = {
      ArrowLeft: selected - 1, ArrowDown: selected - 1, ArrowRight: selected + 1, ArrowUp: selected + 1,
      PageDown: selected - 7, PageUp: selected + 7, Home: 0, End: last,
    }
    if (event.key in keys) {
      event.preventDefault()
      setSelected(Math.min(last, Math.max(0, keys[event.key])))
    }
  }

  return <div className="daily-chart">
    <div className="day-price"><span>{date(selected)}</span><strong>{money(selectedPrice)}</strong></div>
    <div className="plot">
      {Array.from(new Set([high, Math.round((low+high)/2), low])).map(n =>
        <div key={n} className="grid-mark" style={{top: height(n, history) + '%'}}>{money(n)}</div>
      )}
      <div role="slider" aria-label="Explore daily prices" tabIndex={0} aria-valuemin={0} aria-valuemax={last}
        aria-valuenow={selected} aria-valuetext={dailyLabel} aria-describedby={captionId}
        className="plot-input" onKeyDown={step} onPointerMove={pickDay}
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId)
          pickDay(event)
        }}>
        <PriceLine history={history}/>
        <div className="cursor-line" style={{left: selected * 100 / last + '%'}}>
          <i style={{top: height(selectedPrice, history) + '%'}}/>
        </div>
      </div>
    </div>
    <div className="plot-dates">
      <span>{date(0)}</span>
      <span>{date(Math.round(last / 2))}</span>
      <span>Today</span>
    </div>
    <p id={captionId}>Tap the chart or use the arrow keys to check a price by date.</p>
  </div>
}

function HistoryDialog({ product, changes, business, close }: HistoryProps & { close: () => void }) {
  const [period, setPeriod] = useState<Period>(30)
  const [now] = useState(Date.now)
  const history = historyWindow(changes, product.price, period)

  return <Dialog className="history-dialog" title="Price history" close={close}>
    <div className="history-product">
      <img src={product.images[0]} alt="" width="46" height="46"/>
      <div><strong>{product.title}</strong><p>{product.color} · {money(product.price)} today</p></div>
    </div>
    <div className="periods" role="group" aria-label="Price history period">
      {periods.map(days => <button key={days} aria-pressed={period === days} onClick={() => setPeriod(days)}>
        {days === 365 ? '1 year' : days + ' days'}
      </button>)}
    </div>
    <dl className="price-stats">
      <div><dt>Lowest</dt><dd>{money(history.low)}</dd></div>
      <div><dt>Average</dt><dd>{money(history.average)}</dd></div>
      <div><dt>Highest</dt><dd>{money(history.high)}</dd></div>
    </dl>
    <DailyChart key={period} now={now} history={history}/>
    <p className="history-note"><b>Sample data</b> · Prices are per unit{business ? ' before bulk discounts' : ''}. We round the average daily price to the nearest rupee.</p>
  </Dialog>
}

export function PriceHistory(props: HistoryProps) {
  const [open, setOpen] = useState(false)
  const history = historyWindow(props.changes, props.product.price, 30)
  return <>
    <button className="history-button" onClick={() => setOpen(true)} aria-haspopup="dialog">
      <PriceLine history={history}/>
      <strong>Price history</strong>
      <Icon name="right" size={17}/>
    </button>
    {open && <HistoryDialog {...props} close={() => setOpen(false)}/>}
  </>
}
