import { useState } from 'react'
import { catalog, byHandle, departments, sony } from './catalog'
import { href, departmentLink, mode, productLink, useShop } from './session'
import { Price, Shelf } from './Products'
import { Icon } from './Icon'
import { discount } from './store'
import { Launches } from './Launches'
import { Assistant } from './Assistant'

const slides = [
  { product: sony, brand: 'SONY', heading: 'WH-1000XM5', detail: 'Wireless headphones with active noise cancellation', theme: 'sound' },
  { product: byHandle('apple-iphone-16')!, brand: 'Apple', heading: 'iPhone 16', detail: '128 GB · A18 chip · 48 MP Fusion camera', theme: 'phone' },
  { product: byHandle('canon-eos-r50')!, brand: 'Canon', heading: 'EOS R50', detail: '24.2 MP mirrorless camera with 18–45 mm kit lens', theme: 'camera' },
]

function Hero() {
  const [index, setIndex] = useState(0)
  const { product, brand, heading, detail, theme } = slides[index]
  return <section className={'hero ' + theme} aria-label="Featured products" aria-roledescription="carousel">
    <div className="hero-stage" key={theme} aria-live="polite">
      <div className="hero-copy">
        <div className="hero-brand">{brand}</div>
        <h1>{heading}</h1>
        <p>{detail}</p>
        <Price product={product}/>
        <a className="primary" href={productLink(product)}>{mode === 'personal' ? 'Shop now' : 'View details'}<Icon name="arrow" size={20}/></a>
      </div>
      <a className="hero-visual" tabIndex={-1} href={productLink(product)}>
        <img src={theme === 'sound' ? '/sony-campaign.webp' : product.images[0]} alt={product.title} fetchPriority="high" />
      </a>
    </div>
    <div className="dots">{slides.map((slide, i) =>
      <button aria-label={'Show ' + slide.product.title} aria-pressed={index === i} key={slide.theme} onClick={() => setIndex(i)} />
    )}</div>
    <div className="hero-controls">
      <button className="arrow" aria-label="Previous slide" onClick={() => setIndex((index + slides.length - 1) % slides.length)}><Icon name="left" size={19}/></button>
      <button className="arrow" aria-label="Next slide" onClick={() => setIndex((index + 1) % slides.length)}><Icon name="right" size={19}/></button>
    </div>
  </section>
}

export function Home() {
  const { history, open } = useShop()
  const business = mode === 'business'
  return <>
    {mode !== 'personal' && <div className="mode-note">
      <div><strong>{business ? 'Dubee for Business' : 'Dubee for Institutions'}</strong>
      <span>{business ? 'Save up to 15% extra on bulk orders. Add items to get a price estimate.' : 'Shortlist products to create a request for quotation (RFQ).'}</span></div>
      <button onClick={() => open('cart')}>{business ? 'View estimate' : 'View shortlist'}<Icon name="arrow" size={17}/></button>
    </div>}
    <Hero/>
    <section aria-label="Shop by category" className="section categories">
      <div className="section-head">
        <h2>Shop by category</h2>
        <a className="view-all" href={departmentLink('all')}>All products<Icon name="right" size={16}/></a>
      </div>
      <div className="category-row">
        {departments.map(({category, featured}) => <a href={departmentLink(category)} key={category}>
          <span className="category-art"><img alt="" src={featured.images[0]} width="136" height="136"/></span>{category}
        </a>)}
      </div>
    </section>
    <Launches/>
    <Shelf title="Dubee picks" items={[...catalog.slice(1,6), sony, ...catalog.slice(6,10)]} link={departmentLink('all')}/>
    <div className="campaign-pair">
      <a href={departmentLink('laptops')}><div><span>Laptops</span><h2>MacBook Air &amp; Surface Laptop</h2>Explore laptops <Icon name="arrow" size={18}/></div><img loading="lazy" src="/macbook-campaign.webp" alt=""/></a>
      <a href={departmentLink('gaming')}><div><span>Gaming</span><h2>PS5 consoles &amp; controllers</h2>Shop gaming <Icon name="arrow" size={18}/></div><img loading="lazy" src="/dualsense-campaign.webp" alt=""/></a>
    </div>
    <Shelf title={mode === 'institution' ? 'More to explore' : 'Top deals'} items={[...catalog].sort((a,b) => discount(b) - discount(a)).slice(0,8)} link={departmentLink(mode === 'institution' ? 'all' : 'deals')}/>
    {history.length > 0 && <Shelf title="Recently viewed" items={history.map(id => byHandle(id)!)}/>}
    <Assistant/>
  </>
}
