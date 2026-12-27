import { useState } from 'react'
import { byHandle } from './catalog'
import { Icon } from './Icon'
import { Breadcrumbs } from './Products'
import { href, mode, productLink } from './session'
import { money } from './store'
import {
  arrival, deliveryFilters, filterOrders, isFulfilled, latestEvent, orderDate,
  orderStage, orderTotal, scanTime, stageNames, type DeliveryFilter,
  type Fulfillment, type Order, type Stage,
} from './orders'

const tabs = { all: 'All orders', unfulfilled: 'Processing', fulfilled: 'Shipped' }
const filters = new URLSearchParams(location.search)
const showPrices = mode !== 'institution'

function DeliveryPartner({ order }: { order: Order }) {
  if (!order.courier) return <>Awaiting courier assignment</>
  return <>{order.courier}{order.viaShiprocket && ' via Shiprocket'}</>
}

function Items({ order, details = false }: { order: Order, details?: boolean }) {
  return <ul className="order-items">
    {order.items.map(item => {
      const product = byHandle(item.handle)!
      return <li key={item.handle}>
        <a href={productLink(product)}>
          <span className="order-art"><img src={product.images[0]} alt="" width="80" height="80"/></span>
          <span><strong>{product.title}</strong>
            <small>{product.color} · Qty {item.quantity}</small>
            {details && showPrices && <b>{money(item.unitPrice * item.quantity)}</b>}
          </span>
        </a>
      </li>
    })}
  </ul>
}

function OrderCard({ order, now, url }: { order: Order, now: number, url: string }) {
  const stage = orderStage(order)
  const arrived = stage === 'delivered'
  const onTheWay = isFulfilled(order) && !arrived
  const icon = arrived ? 'check' : onTheWay ? 'truck' : 'clock'
  return <article className="order-card" aria-label={'Order #' + order.id}>
    <div className="order-meta">
      <a href={url}>#{order.id}</a>
      <span>Placed on {orderDate(order.events[0].time)}</span>
      {showPrices && <span>Total <b>{money(orderTotal(order.items))}</b></span>}
      <span className={'order-badge ' + stage}><Icon name={icon} size={15}/>{stageNames[stage]}</span>
    </div>
    <div className="order-body">
      <Items order={order}/>
      <div className={'shipment-state ' + stage}>
        <strong>{arrival(order, now)}</strong>
        <span><DeliveryPartner order={order}/></span>
        <small>{order.destination}</small>
      </div>
      <a href={url} className={onTheWay ? 'primary' : 'secondary'}>
        {onTheWay ? 'Track order' : 'View order'} <Icon name="right" size={16}/>
      </a>
    </div>
  </article>
}

export function Orders({ orders, now }: { orders: Order[], now: number }) {
  const [params, setParams] = useState(filters)
  const tab = params.get('fulfillment')
  const fulfillment = tab === 'fulfilled' || tab === 'unfulfilled' ? tab : 'all'
  const status = params.get('delivery')
  const delivery = status && Object.hasOwn(deliveryFilters, status) ? status as DeliveryFilter : 'all'
  const query = params.get('find') || ''
  const matches = filterOrders(orders, fulfillment, delivery, query)
  const results = (key: Fulfillment) => filterOrders(orders, key, delivery, query).length

  function change(key?: string, value = '') {
    const next = key ? new URLSearchParams(params) : new URLSearchParams()
    if (key && value && !(key !== 'find' && value === 'all')) next.set(key, value)
    else if (key) next.delete(key)
    window.history.replaceState(null, '', href('/orders?' + next))
    setParams(next)
  }

  return <div className="order-page">
    <Breadcrumbs>My orders</Breadcrumbs>
    <div className="orders-heading">
      <div><h1>My orders</h1><p>Track deliveries and review past purchases. All orders shown are examples.</p></div>
      <label className="order-search">
        <Icon name="search" size={19}/>
        <input type="search" placeholder="Item, order ID or courier" aria-label="Search orders"
          value={query} maxLength={100} onChange={event => change('find', event.target.value)}/>
      </label>
    </div>
    <div className="order-controls">
      <div role="group" aria-label="Order status">
        {(Object.keys(tabs) as Fulfillment[]).map(key => <button key={key} aria-pressed={key === fulfillment}
          onClick={() => change('fulfillment', key)}>{tabs[key]} <span>{results(key)}</span></button>)}
      </div>
      <select aria-label="Delivery status" value={delivery} onChange={event => change('delivery', event.target.value)}>
        {Object.entries(deliveryFilters).map(([value,label]) => <option value={value} key={value}>{label}</option>)}
      </select>
    </div>
    <div className="order-note">
      <span role="status">{matches.length} {matches.length === 1 ? 'order' : 'orders'}</span>
      {matches.length > 0 && <span>{delivery === 'delivered' ? 'Most recent deliveries first' :
        fulfillment === 'unfulfilled' ? 'Tracking starts after courier pickup.' :
        fulfillment === 'fulfilled' && delivery === 'all' ? 'Includes delivered orders.' :
        'Upcoming deliveries first'}</span>}
    </div>
    {matches.length ? <div className="order-list">{matches.map(order =>
      <OrderCard key={order.id} order={order} now={now} url={href('/orders/' + order.id + '?' + params)}/>
    )}</div> : <div className="empty">
      <Icon name="box" size={40}/><h2>No matching orders</h2>
      <p>Check your order ID or try a different delivery status.</p>
      <button className="secondary" onClick={() => change()}>Show all orders</button>
    </div>}
  </div>
}

function ShipmentProgress({ stage }: { stage: Stage }) {
  const milestones: Stage[] = ['placed', 'packed', stage === 'transit' ? 'transit' : 'shipped', 'out', 'delivered']
  const current = milestones.indexOf(stage)
  return <ol className="shipment-progress" aria-label="Delivery progress">
    {milestones.map((milestone, i) => {
      const done = i < current || stage === 'delivered'
      return <li key={milestone} className={done ? 'done' : ''} aria-current={i === current ? 'step' : undefined}>
        <span>{done && <Icon name="check" size={15}/>}</span>
        {milestone === 'placed' ? 'Confirmed' : stageNames[milestone]}
      </li>
    })}
  </ol>
}

function TrackingId({ id }: { id: string }) {
  const [notice, setNotice] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(id)
      setNotice('Tracking ID copied')
    } catch {
      setNotice('Select the tracking ID and copy it manually.')
    }
  }
  return <div className="tracking-code">
    <dt>Tracking ID</dt>
    <dd><span>{id}</span><button aria-label="Copy tracking ID" onClick={copy}>
      <Icon name={notice === 'Tracking ID copied' ? 'check' : 'copy'} size={17}/>
    </button></dd>
    {notice && <dd className="copy-note" role="status">{notice}</dd>}
  </div>
}

export function Tracking({ order, now }: { order?: Order, now: number }) {
  const back = href('/orders?' + filters)
  if (!order) return <div className="empty">
    <Icon name="box" size={44}/><h1>Order not found</h1>
    <p>Check the order ID or find your order in My orders.</p><a className="primary" href={href('/orders')}>My orders</a>
  </div>
  const latest = latestEvent(order)
  return <div className="order-page">
    <Breadcrumbs><a href={back}>My orders</a><Icon name="right" size={13}/>#{order.id}</Breadcrumbs>
    <div className="track-heading">
      <h1>Order #{order.id}</h1>
      <p>Sample order · Tracking updates are simulated.</p>
    </div>
    <div className="tracking-layout">
      <div>
        <section className="shipment-panel" aria-label="Shipment status">
          <div className="shipment-banner">
            <div>
              <b>{stageNames[latest.stage]}</b>
              <h2>{arrival(order, now)}</h2>
              <p>{latest.detail}</p>
              <time dateTime={new Date(latest.time).toISOString()}>
                Updated {orderDate(latest.time)} · {scanTime(latest.time)} IST
              </time>
            </div>
            <img src="/dubee-delivery.svg" width="240" height="128" alt=""/>
          </div>
          <ShipmentProgress stage={latest.stage}/>
          <dl className="shipment-info">
            <div><dt>Delivery partner</dt><dd><DeliveryPartner order={order}/></dd></div>
            {order.trackingId ? <TrackingId id={order.trackingId}/> :
              <div><dt>Tracking ID</dt><dd>Available after pickup</dd></div>}
          </dl>
        </section>
        <section className="tracking-history">
          <div><h2>Tracking history</h2><span>Times shown in IST</span></div>
          <ol>
            {order.events.slice().reverse().map(event =>
              <li key={event.time}>
                <div><h3>{stageNames[event.stage]}</h3><p>{event.detail}</p></div>
                <time dateTime={new Date(event.time).toISOString()}>{orderDate(event.time)} · {scanTime(event.time)}</time>
              </li>
            )}
          </ol>
        </section>
      </div>
      <aside className="order-summary" aria-label="Order summary">
        <h2>Order summary</h2>
        <p>Placed on {orderDate(order.events[0].time)}</p>
        <Items order={order} details/>
        {showPrices && <div className="order-total">Order total <strong>{money(orderTotal(order.items))}</strong></div>}
        <div className="order-destination"><Icon name="pin" size={19}/>
          <div><span>{latest.stage === 'delivered' ? 'Delivered to' : 'Delivering to'}</span><strong>{order.destination}</strong></div>
        </div>
      </aside>
    </div>
  </div>
}
