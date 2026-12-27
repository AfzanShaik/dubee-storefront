import { useRef, useState, useEffect, type ReactNode } from 'react'
import { addLabel, href, mode, productLink, useShop } from './session'
import { money, discount, MAX_QUANTITY } from './store'
import { Icon } from './Icon'
import type { Product } from './types'

export function Breadcrumbs({ children }: { children: ReactNode }) {
  return <nav aria-label="Breadcrumb" className="crumb"><a href={href('/')}>Home</a><Icon name="right" size={13}/>{children}</nav>
}

export function Favorite({ product }: { product: Product }) {
  const { toggle, wishlist } = useShop()
  const saved = wishlist.includes(product.handle)
  return <button className={'favorite icon-button' + (saved ? ' saved' : '')} aria-pressed={saved}
    aria-label={(saved ? 'Remove from wishlist, ' : 'Save to wishlist, ') + product.title}
    onClick={() => toggle(product.handle)}><Icon name="heart" fill={saved} size={21}/></button>
}

export function Price({ product }: { product: Product }) {
  if (mode === 'institution') return <strong className="rfq-price">Price on request</strong>
  return <div className="price">
    <strong>{money(product.price)}</strong>
    {discount(product) > 0 && <><s>{money(product.compareAt)}</s><span>{discount(product)}% off</span></>}
  </div>
}

export function Rating({ product }: {product: Product}) {
  return <span className="rating" aria-label={product.rating + ' out of 5, ' + product.reviewCount + ' sample ratings'}>
    <Icon name="star" fill size={15}/>{product.rating.toFixed(1)}
    <span>({product.reviewCount.toLocaleString('en-IN')})</span>
  </span>
}

export function Quantity({ count, change, max = MAX_QUANTITY }: { count: number, change: (n:number) => void, max?: number }) {
  const [text, setText] = useState(String(count))
  useEffect(() => { setText(String(count)) }, [count])
  return <div className="stepper">
    <button aria-label="Decrease quantity" disabled={count <= 1} onClick={() => change(count - 1)}><Icon name="minus" size={16}/></button>
    <input aria-label="Quantity" inputMode="numeric" maxLength={3} value={text}
      onChange={e => {
        const value = e.target.value
        if (!/^\d*$/.test(value)) return
        setText(value)
        if (Number(value) > 0) change(Math.min(Number(value), max))
      }}
      onBlur={() => setText(String(count))} />
    <button aria-label="Increase quantity" disabled={count >= max} onClick={() => change(count + 1)}><Icon name="plus" size={16}/></button>
  </div>
}

export function ProductCard({ product }: { product: Product }) {
  const { add } = useShop()
  return <article className="card">
    <Favorite product={product} />
    <a className="card-link" href={productLink(product)}>
      <div className="card-art"><img alt="" width="240" height="210" loading="lazy" src={product.images[0]}/></div>
      <div className="card-meta"><span>{product.brand}</span><Rating product={product}/></div>
      <h3>{product.title}</h3>
      <Price product={product}/>
    </a>
    <button className="secondary quick-add" onClick={() => add(product)} aria-label={addLabel + ', ' + product.title}>
      <Icon name={mode === 'personal' ? 'cart' : 'plus'} size={17}/>{addLabel}
    </button>
  </article>
}

export function Shelf({ title, items, link }: { title: string, items: Product[], link?: string }) {
  const list = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState([true, true])
  useEffect(() => {
    const rail = list.current!
    const update = () => setEdges([rail.scrollLeft <= 2, rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2])
    const resize = new ResizeObserver(update)
    resize.observe(rail)
    rail.addEventListener('scroll', update)
    return () => { resize.disconnect(); rail.removeEventListener('scroll', update) }
  }, [items.length])
  function move(direction: number) {
    const rail = list.current!
    const step = rail.children[1].getBoundingClientRect().x - rail.children[0].getBoundingClientRect().x
    rail.scrollBy({left: direction * step * Math.max(1, Math.floor((rail.clientWidth + 20) / step) - 1)})
  }
  return <section className="section shelf" aria-label={title}>
    <div className="section-head">
      <h2>{title}</h2>
      {link && <a className="view-all" href={link}>View all<Icon name="right" size={16}/></a>}
      {items.length > 1 && !(edges[0] && edges[1]) && <div className="rail-controls">
        <button aria-label="Previous products" className="arrow" disabled={edges[0]} onClick={() => move(-1)}><Icon name="left" size={18}/></button>
        <button aria-label="Next products" className="arrow" disabled={edges[1]} onClick={() => move(1)}><Icon name="right" size={18}/></button>
      </div>}
    </div>
    <div className="rail" ref={list}>{items.map(p => <ProductCard key={p.handle} product={p}/>)}</div>
  </section>
}

export function Empty({ title, text }: { title: string, text: string }) {
  return <div className="empty"><Icon name="box" size={44}/><h2>{title}</h2><p>{text}</p>
    <a className="primary" href={departmentLinkAll}>Browse all products<Icon name="arrow" size={18}/></a>
  </div>
}
const departmentLinkAll = href('/collections/all')
