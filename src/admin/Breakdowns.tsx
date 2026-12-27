import { useState } from 'react'
import { Icon } from '../Icon'
import { catalog } from '../catalog'
import { money } from '../store'
import { channels, devices, statuses } from './model'
import { number, percent, type Page } from './metrics'
import { ratio, type Report } from './report'
import { dateLabel } from './dates'

const colours = ['#ffca16', '#272a3a', '#5986e8', '#32ac93', '#c1c8d8']

function Ring({title, unit, rows}: {title: string, unit: string, rows: [string,number][]}) {
  const [active, choose] = useState<number | null>(null)
  const total = rows.reduce((sum, [,n]) => sum+n,0)
  let offset = 0
  return <section className="dc-panel dc-ring">
    <h2>{title}</h2>
    <div className="dc-ring-content">
      <div className="dc-wheel" aria-hidden="true">
        <svg viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="51" fill="none" stroke="#f0f1f4" strokeWidth="15"/>
          {rows.map(([label,n],i)=>{
            const size = ratio(n,total)
            const position = offset
            offset += size
            const span = size === 100 ? 100 : Math.max(0, size - .65)
            return <circle key={label} cx="60" cy="60" r="51" fill="none" stroke={colours[i]}
              strokeWidth={active === i ? 18 : 15} opacity={active !== null && active !== i ? .45 : 1}
              pathLength="100" strokeDasharray={span + ' ' + (100-span)} strokeDashoffset={-position} transform="rotate(-90 60 60)"
              onPointerEnter={()=>choose(i)} onPointerLeave={()=>choose(null)}/>
          })}
        </svg>
        <div><strong>{number(active === null ? total : rows[active][1])}</strong><span>{active === null ? unit : rows[active][0]}</span></div>
      </div>
      <ul onPointerLeave={()=>choose(null)}>
        {rows.map(([name,count],i)=><li key={name} onPointerEnter={()=>choose(i)}>
          <i style={{background:colours[i]}}/><span>{name}</span><b>{number(count)}</b>
          <span>{percent(ratio(count,total))}</span>
        </li>)}
      </ul>
    </div>
  </section>
}

export function Breakdown({page, report}: {page:Page, report:Report}) {
  if (page === 'sales') {
    const ordered = [...statuses].sort((a,b)=>report.statuses[b] - report.statuses[a])
    return <Ring title="Order status" unit="Orders" rows={ordered.map(s=>[s,report.statuses[s]])}/>
  }
  if (page === 'customers') {
    const {newBuyers, returning, noOrders} = report.total
    return <Ring title="Active users" unit="Users" rows={[[ 'No orders',noOrders],['First-time buyers',newBuyers],['Returning buyers',returning]]}/>
  }
  if (page === 'traffic') return <Ring title="Visits by device" unit="Visits" rows={devices.map(d=>[d,report.devices[d].visits])}/>
  return <Ring title="Traffic sources" unit="Visits" rows={channels.map(c=>[c,report.sources[c].visits])}/>
}

export function Funnel({report}: {report:Report}) {
  const {visits, productVisits,cart,checkouts,orders,conversion} = report.total
  const stages: [string,number][] = [['Website visits',visits],['Viewed a product',productVisits],
    ['Added to cart',cart],['Started checkout',checkouts],['Placed an order',orders]]
  return <section className="dc-panel dc-funnel">
    <div className="dc-panel-title"><h2>Conversion funnel</h2><b>{percent(conversion)}</b></div>
    <ol>{stages.map(([label,n])=><li key={label}>
      <div><span>{label}</span><b>{number(n)}</b><span>{percent(ratio(n,visits))}</span></div>
      <div className="dc-track"><i style={{width:ratio(n,visits)+'%'}}/></div>
    </li>)}</ol>
  </section>
}

function ListPanel({title, caption, rows}: {title:string, caption?:string, rows:[string,string][]}) {
  return <section className="dc-panel dc-list"><h2>{title}</h2>{caption && <p>{caption}</p>}
    <dl>{rows.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
  </section>
}

export function OrderHealth({report}: {report:Report}) {
  const {orders,units,shipped,cancelled,returned,net,sales} = report.total
  return <ListPanel title="Order performance" rows={[
    ['Units ordered',number(units)],['Average selling price',units ? money(Math.round(sales/units)) : '—'],
    ['Shipped orders',number(shipped)],['Cancellation rate',orders ? percent(ratio(cancelled,orders)) : '—'],
    ['Return rate',shipped ? percent(ratio(returned,shipped)) : '—'],['Cancelled & returned value',money(sales-net)],
  ]}/>
}

export function CustomerPanels({report}: {report:Report}) {
  const {buyers, users, visitors, signups, returning} = report.total
  return <>
    <ListPanel title="Customer activity" caption={dateLabel(report.range)} rows={[
      ['Unique visitors', number(visitors)],['New registrations',number(signups)],
      ['Users who placed an order',number(buyers)], ['Active users with no orders',number(report.total.noOrders)],
      ['Share of active users who ordered',users ? percent(ratio(buyers,users)) : '—'],
      ['Returning share of buyers',buyers ? percent(ratio(returning,buyers)) : '—'],
    ]}/>
    <ListPanel title="Registered accounts" caption={'As of ' + dateLabel({...report.range,start:report.range.end})} rows={[
      ['Total accounts',number(report.registered)],['Ordered at least once', number(report.registered-report.neverOrdered)],
      ['Never ordered',number(report.neverOrdered)],
      ['Share with no orders',percent(ratio(report.neverOrdered,report.registered))],
    ]}/>
  </>
}

export function SourceTable({report}: {report:Report}) {
  return <section className="dc-panel dc-table">
    <h2>Traffic by source</h2>
    <div className="dc-table-area" role="region" tabIndex={0} aria-label="Traffic by source">
      <table><thead><tr><th>Channel</th><th>Visits</th><th>Orders</th><th>Conversion</th><th>Gross sales</th></tr></thead>
        <tbody>{channels.map((channel,i)=>{
          const {visits,orders,conversion,sales} = report.sources[channel]
          return <tr key={channel}>
            <th><i style={{background:colours[i]}}/>{channel}</th><td>{number(visits)}</td>
            <td>{number(orders)}</td><td>{visits ? percent(conversion) : '—'}</td><td>{money(sales)}</td>
          </tr>
        })}</tbody>
      </table>
    </div>
  </section>
}

const columns = { sales:'Gross sales', orders:'Orders', units:'Units', visits:'Product visits', conversion:'Conversion', returns:'Returns' }
type Sort = keyof typeof columns

export function ProductTable({report, expand}: {report:Report, expand?:()=>void}) {
  const [sort, setSort] = useState<Sort>('sales')
  const [desc, setDesc] = useState(true)
  const [query, setQuery] = useState('')
  const results = catalog.filter(p=>[p.title,p.category,p.brand].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
    .map(p=>({product:p,...report.products[p.handle]}))
    .sort((a,b)=>(b[sort]-a[sort])*(desc ? 1 : -1))
  const visible = expand ? results.filter(p=>p.orders > 0).slice(0,5) : results
  const fields: Sort[] = expand ? ['orders','units','sales'] : ['visits','orders','units','conversion','returns','sales']
  return <section className="dc-panel dc-table">
    <div className="dc-panel-title"><h2>{expand ? 'Top products' : 'Products (' + results.length + ')'}</h2>
      {expand ? <button className="dc-more" onClick={expand}>View all <Icon name="right" size={15}/></button> :
        <label className="dc-search"><Icon name="search" size={17}/><input aria-label="Search products" type="search" value={query}
          onChange={event=>setQuery(event.target.value)} placeholder="Search products"/></label>}
    </div>
    <div className="dc-table-area" role="region" aria-label="Product performance" tabIndex={0}>
      <table><thead><tr><th>Product</th>{fields.map(field=>
        <th key={field} aria-sort={sort === field ? desc ? 'descending' : 'ascending' : undefined}>
          <button onClick={()=>{setDesc(field !== sort || !desc);setSort(field)}}>
            {columns[field]}{sort === field && <span aria-hidden="true">{desc ? ' ↓' : ' ↑'}</span>}
          </button>
        </th>)}</tr></thead>
        <tbody>{visible.map(row=><tr key={row.product.handle}>
          <th><div className="dc-product"><img width="36" height="36" src={row.product.images[0]} alt=""/>
            <span>{row.product.title}</span></div></th>
          {fields.map(field=><td key={field}>{field === 'sales' ? money(row.sales) :
            field === 'conversion' ? row.visits ? percent(row.conversion) : '—' : number(row[field])}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
    {!visible.length && <div className="dc-no-results">{query ? <>No products match your search. <button onClick={()=>setQuery('')}>Clear search</button></> :
      'No orders in this period.'}</div>}
  </section>
}
