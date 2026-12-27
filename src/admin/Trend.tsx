import { useId, useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Icon } from '../Icon'
import { dayCount, dateLabel, shortDate } from './dates'
import { changeLabel, formatMetric, labels, monetary, number, type Metric } from './metrics'
import { groupTrend, type Report } from './report'

type Bucket = ReturnType<typeof groupTrend>[number]
type SeriesProps = {
  current: Report
  previous: Report
  keys: readonly Metric[]
  metric: Metric
  select: (key: Metric) => void
}

const palette = ['#d69e00', '#167765', '#536ad7', '#ad5cbe']
const xAt = (index: number, size: number) => size === 1 ? 50 : index * 100 / (size-1)

function linePath(values: number[], y: (v: number) => number) {
  return values.map((v, i) => (i ? 'L' : 'M') + xAt(i,values.length) + ',' + y(v)).join(' ')
}

function MiniChart({values}: {values:number[]}) {
  const low = Math.min(...values)
  const high = Math.max(...values)
  const height = (v:number) => high === low ? 50 : 92 - 84 * (v - low) / (high - low)
  const d = linePath(values, height)
  const id = useId()
  return <svg className="dc-spark" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop stopColor="currentColor" stopOpacity=".24"/><stop offset="1" stopColor="currentColor" stopOpacity=".02"/>
    </linearGradient></defs>
    <path d={d + ' L100,100 L0,100Z'} fill={'url(#' + id + ')'}/>
    <path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" vectorEffect="non-scaling-stroke" strokeLinejoin="round"/>
  </svg>
}

export function Scorecards({current, previous, keys, metric, select}: SeriesProps) {
  const buckets = useMemo(() => {
    const daily = groupTrend(current,1)
    return daily.length <= 30 ? daily : Array.from({length:30},(_,i) => daily[Math.round((daily.length-1)*i/29)])
  },[current])
  return <div className="dc-kpis">
    {keys.map((key,i) => {
      const value = current.total[key], prior = previous.total[key]
      const trend = value === prior || !prior ? 'even' : (value > prior) !== (key === 'noOrders') ? 'up' : 'down'
      return <button key={key} className="dc-kpi" aria-pressed={metric === key} onClick={() => select(key)}
        title={(key === 'noOrders' ? 'Registered visitors without an order this period.' : 'View ' + labels[key].toLowerCase() + ' over time.') + ' Previous period ' + formatMetric(key,prior)}>
        <span className="dc-kpi-name">{labels[key]}
          <Icon size={17} name={monetary(key) ? 'rupee' : key === 'orders' ? 'bag' : key === 'units' ? 'box' :
            ['noOrders','newBuyers','returning','users','visitors'].includes(key) ? 'people' : key === 'conversion' ? 'bars' : 'eye'}/>
        </span>
        <strong>{formatMetric(key,value)}</strong>
        <span className="dc-kpi-foot">
          <span className={'dc-change ' + trend}>{changeLabel(value,prior)}</span>
          {buckets.length > 1 && <span className="dc-kpi-spark" style={{color: palette[i]}}>
            <MiniChart values={buckets.map(b => b[key])}/>
          </span>}
        </span>
      </button>
    })}
  </div>
}

function axisLabel(value: number, key: Metric) {
  if (key === 'conversion') return +value.toFixed(2) + '%'
  if (!monetary(key)) return number(value)
  if (value >= 10000000) return '₹' + +(value/10000000).toFixed(2) + 'Cr'
  if (value >= 100000) return '₹' + +(value/100000).toFixed(2) + 'L'
  if (value >= 1000) return '₹' + +(value/1000).toFixed(2) + 'K'
  return '₹' + number(value)
}

// Use readable increments, without cropping spikes or implying negative counts.
function axis(values: number[], key: Metric) {
  const min = Math.min(...values), max = Math.max(...values)
  const spread = Math.max(max-min, max*.3, key === 'conversion' ? 1 : 4)
  const power = 10 ** Math.floor(Math.log10(spread / 4))
  const step = [1,2,2.5,5,10].map(n=>n*power).find(n=>n>=spread/4 && (key === 'conversion' || Number.isInteger(n))) ?? 1
  const top = Math.max(4*step,Math.ceil(max/step)*step)
  const base = Math.max(0, Math.min(top - step*4, Math.floor(min/step)*step))
  const ticks = Array.from({ length: Math.round((top-base)/step)+1 },(_,i)=>top - i*step)
  return {ticks, y: (v:number)=>100*(top-v)/(top-base)}
}

function Plot({selected, comparison, metric, compare}: {
  selected:Bucket[], comparison:Bucket[], metric:Metric, compare:boolean
}) {
  const [cursor, setCursor] = useState<number | null>(null)
  const id = useId()
  const values = selected.map(b=>b[metric])
  const previous = comparison.map(b=>b[metric])
  const {ticks, y} = axis(compare ? [...values,...previous] : values, metric)
  const last = values.length-1
  const index = Math.min(cursor ?? last,last)
  const x = xAt(index, values.length)
  const d = linePath(values, y)
  const labelsCount = Math.min(values.length,6)

  function pick(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const position = (event.clientX - rect.left) / rect.width
    setCursor(Math.round(Math.min(1, Math.max(0,position))*last))
  }
  function move(event: KeyboardEvent<HTMLDivElement>) {
    const keys: Record<string,number> = {
      ArrowRight:index+1, ArrowUp:index+1, ArrowLeft:index-1, ArrowDown:index-1,
      Home:0, End:last, Escape:last,
    }
    if (Object.hasOwn(keys,event.key)) {
      event.preventDefault()
      setCursor(event.key === 'Escape' ? null : Math.max(0,Math.min(last,keys[event.key])))
    }
  }

  if (!last) {
    const max = Math.max(values[0], compare ? previous[0] : 0, 1)
    return <div className="dc-single">{[selected[0], ...(compare ? [comparison[0]] : [])].map(b=>
      <div key={b.start}>
        <p>{dateLabel(b)}<b>{formatMetric(metric,b[metric])}</b></p>
        <div className="dc-track"><i style={{width: b[metric]/max*100 + '%'}}/></div>
      </div>)}</div>
  }
  return <div className="dc-plot">
    {ticks.map(t => <div key={t} className="dc-gridline" style={{top:y(t)+'%'}}><span>{axisLabel(t,metric)}</span></div>)}
    <div className="dc-plot-area" role="slider" tabIndex={0} aria-label={'Explore ' + labels[metric].toLowerCase()}
      aria-valuemin={0} aria-valuemax={last} aria-valuenow={index}
      aria-valuetext={dateLabel(selected[index]) + ', ' + formatMetric(metric,values[index]) +
        (compare ? ', previous period ' + formatMetric(metric,previous[index]) : '')}
      onPointerDown={event=>{event.currentTarget.setPointerCapture(event.pointerId);pick(event)}}
      onPointerMove={pick} onPointerLeave={e=>{if (e.pointerType === 'mouse') setCursor(null)}}
      onKeyDown={move} onFocus={()=>setCursor(last)} onBlur={()=>setCursor(null)}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffca17" stopOpacity=".35"/><stop offset="1" stopColor="#ffca17" stopOpacity=".02"/>
        </linearGradient></defs>
        <path d={d+' L100,100 L0,100Z'} fill={'url(#'+id+')'}/>
        {compare && <path className="dc-prev-line" d={linePath(previous,y)} vectorEffect="non-scaling-stroke"/>}
        <path className="dc-current-line" d={d} vectorEffect="non-scaling-stroke"/>
      </svg>
      <i className="dc-dot" style={{left:x+'%',top:y(values[index])+'%'}}/>
      {cursor !== null && <>
        <i className="dc-cursor" style={{left:x+'%'}}/>
        <span className="dc-tooltip" style={{left:x+'%', transform:'translateX(-'+x+'%)'}}>
          {dateLabel(selected[index])}<b>{formatMetric(metric,values[index])}</b>
          {compare && <>{dateLabel(comparison[index])}<b>{formatMetric(metric,previous[index])}</b></>}
        </span>
      </>}
    </div>
    <div className="dc-axis">{Array.from({length:labelsCount},(_,i)=>{
      const point = Math.round(last*i/(labelsCount-1))
      return <span key={point} style={{left:xAt(point,values.length)+'%'}}>{shortDate(selected[point].start)}</span>
    })}</div>
  </div>
}

export function Trend({current,previous,metric}: Pick<SeriesProps,'current'|'previous'|'metric'>) {
  const days = dayCount(current.range)
  const [interval, setIntervalDays] = useState(days > 90 ? 7 : 1)
  const remainder = days % interval
  const [compare, setCompare] = useState(true)
  const selected = useMemo(()=>groupTrend(current,interval),[current,interval])
  const comparison = useMemo(()=>groupTrend(previous,interval),[previous,interval])
  return <section className="dc-panel dc-trend">
    <div className="dc-panel-title">
      <h2>{labels[metric]} {days === 1 ? 'by day' : 'over time'}</h2>
      {days > 7 && <select aria-label="Chart interval" value={interval} onChange={e=>setIntervalDays(+e.target.value)}>
        <option value="1">Daily</option><option value="7">Weekly</option>
        {days > 30 && <option value="30">30 days</option>}
      </select>}
    </div>
    <div className="dc-legend">
      <span>Selected period</span>
      <button aria-pressed={compare} title="Toggle previous period" onClick={()=>setCompare(!compare)}>Previous period</button>
    </div>
    <Plot key={metric+interval} {...{selected,comparison,metric,compare}}/>
    {remainder > 0 && <p className="dc-annotation">Final interval covers {remainder} {remainder === 1 ? 'day' : 'days'}.</p>}
    {metric === 'noOrders' && <p className="dc-annotation">Each point counts registered users who visited but didn’t order in that interval.</p>}
  </section>
}
