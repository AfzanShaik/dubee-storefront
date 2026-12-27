import { useMemo, useState } from 'react'
import { Icon } from '../Icon'
import { Breakdown, CustomerPanels, Funnel, OrderHealth, ProductTable, SourceTable } from './Breakdowns'
import { Export, Guide, RangePicker, type Selection } from './Controls'
import { comparisonRange, dateLabel, indiaToday, presetLabels, presetRange } from './dates'
import { createDemo } from './demo'
import { pages, type Page, type Metric } from './metrics'
import { buildReport } from './report'
import { Scorecards, Trend } from './Trend'
import './console.css'

// This module is loaded only on the standalone report route.
const today = indiaToday()
const sample = createDemo(today)
const reportNames = Object.keys(pages) as Page[]

export default function Console() {
  const [page, setPage] = useState<Page>('overview')
  const [dialog, setDialog] = useState<'date'|'guide'|null>(null)
  const [metric, select] = useState<Metric>('visits')
  const [range, setRange] = useState<Selection>({preset:'month', ...presetRange('month',today)})
  const current = useMemo(()=>buildReport(sample,range),[range])
  const previous = useMemo(()=>buildReport(sample,comparisonRange(range)),[range])
  const dateName = range.preset === 'custom' ? 'Custom range' : presetLabels[range.preset]
  const changePage = (next:Page) => {
    setPage(next)
    select(pages[next].metrics[0])
    window.scrollTo({top:0,behavior:'instant'})
  }
  const close = () => setDialog(null)
  return <div className="dc">
    <title>{pages[page].title + ' | Dubee Admin'}</title>
    <a href="#reports" className="skip">Skip to reports</a>
    <header className="dc-header">
      <div className="dc-brand">
        <img alt="Dubee Electronics" src="/dubee.svg" width="138" height="35"/>
        <span>Admin console</span>
      </div>
      <div className="dc-tools">
        <span className="dc-sample">Sample data</span>
        <button aria-label="Metric guide" onClick={()=>setDialog('guide')}><Icon name="info" size={17}/><span>Metric guide</span></button>
        <a href="/" aria-label="View storefront"><span>View storefront</span><Icon name="external" size={15}/></a>
      </div>
    </header>
    <aside className="dc-sidebar">
      <p>Reports</p>
      <nav aria-label="Reports">{reportNames.map(name=>
        <button key={name} aria-label={pages[name].label} aria-current={name === page ? 'page' : undefined} onClick={()=>changePage(name)}>
          <Icon name={pages[name].icon} size={19}/>{name === 'sales' ? <span>Sales<span className="dc-long-label"> &amp; orders</span></span> : pages[name].label}
        </button>
      )}</nav>
      <div className="dc-locale">India · INR<span>India Standard Time</span></div>
    </aside>
    <main id="reports" className="dc-main">
      <div className="dc-heading">
        <div>
          <h1>{pages[page].title}</h1>
          <p>{dateLabel(range)} <span>vs {dateLabel(previous.range)}</span></p>
        </div>
        <div className="dc-actions">
          <button className="dc-calendar" aria-label={'Date range, ' + dateName} aria-haspopup="dialog" onClick={()=>setDialog('date')}>
            <Icon name="calendar" size={17}/>{dateName}<Icon name="down" size={14}/>
          </button>
          <Export current={current} previous={previous}/>
        </div>
      </div>
      <Scorecards current={current} previous={previous} keys={pages[page].metrics} metric={metric} select={select}/>
      {page !== 'products' && <div className="dc-row">
        <Trend key={range.start+range.end+page} current={current} previous={previous} metric={metric}/>
        <Breakdown page={page} report={current}/>
      </div>}
      {page === 'products' ? <>
        <Trend key={range.start+range.end} current={current} previous={previous} metric={metric}/>
        <ProductTable report={current}/>
      </> : <div className="dc-row">
        {page === 'customers' ? <CustomerPanels report={current}/> : <>
          {page === 'traffic' ? <SourceTable report={current}/> :
            <ProductTable report={current} expand={()=>changePage('products')}/>}
          {page === 'sales' ? <OrderHealth report={current}/> : <Funnel report={current}/>}
        </>}
      </div>}
      <p className="dc-footnote">Sample data for this preview. All dates use IST and all amounts are in INR.</p>
    </main>
    {dialog === 'guide' && <Guide close={close}/>}
    {dialog === 'date' && <RangePicker selected={range} today={today} apply={selection=>{setRange(selection); close()}} close={close}/>}
  </div>
}
