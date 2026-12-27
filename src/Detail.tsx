import { useEffect, useState } from 'react'
import { catalog } from './catalog'
import { useShop, addLabel, mode, departmentLink, basketName } from './session'
import { calcLine, money, volumeTiers, related, MAX_QUANTITY } from './store'
import { Breadcrumbs, Favorite, Price, Quantity, Rating, Shelf } from './Products'
import { sampleReviews } from './reviews'
import { Dialog } from './Dialog'
import { Icon } from './Icon'
import { PriceHistory } from './PriceHistory'
import { ProductOffers } from './ProductOffers'
import { sampleActivity } from './sampleActivity'
import { purchaseTrend } from './activity'
import type { Product } from './types'

function Gallery({ product }: { product: Product }) {
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState(false)
  const thumbs = <div className="thumbs">{product.images.map((src, i) =>
    <button key={src} aria-pressed={i === index} aria-label={'View photo ' + (i+1)} onClick={() => setIndex(i)}>
      <img alt="" src={src}/>
    </button>)}</div>
  return <div className="gallery">
    {thumbs}
    <button className="main-photo" aria-label="Enlarge product photo" onClick={() => setZoom(true)}>
      <img key={index} alt={product.title + ', view ' + (index+1)} src={product.images[index]}/>
      <span><Icon name="zoom"/></span>
    </button>
    {zoom && <Dialog title={product.title} close={() => setZoom(false)} className="lightbox">
      <img src={product.images[index]} alt={product.title}/>{thumbs}
    </Dialog>}
  </div>
}

function Reviews({ product }: { product: Product }) {
  const [form, setForm] = useState(false)
  const [review, setReview] = useState<{ text: string, stars: number }>()
  const samples = sampleReviews[product.handle].map((text, i) => ({ text, stars: i ? 4 : 5 }))
  const entries = review ? [review, ...samples] : samples
  return <section className="reviews section" id="reviews">
    <div className="section-head"><h2>Customer reviews</h2>
      <button className="secondary" onClick={() => setForm(true)}>{review ? 'Edit review' : 'Write a review'}</button>
    </div>
    <div className="review-layout">
      <div><strong>{product.rating.toFixed(1)} <span>/ 5</span></strong>
        <p>Based on {product.reviewCount.toLocaleString('en-IN')} sample ratings</p>
      </div>
      <div>{entries.map(({text, stars}, i) => <article key={i}>
        <div><span aria-label={stars + ' stars'}>{[1,2,3,4,5].map(n => <Icon key={n} name="star" fill={n <= stars} size={16}/>)}</span>
          <small>{review && !i ? 'Your draft' : 'Sample review'}</small></div>
        <p>{text}</p>
      </article>)}</div>
    </div>
    {form && <Dialog title="Write a review" close={() => setForm(false)}>
      <form className="form" onSubmit={e => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        setReview({ text: String(data.get('text')).trim(), stars: Number(data.get('stars')) })
        setForm(false)
      }}>
        <p>Your review won’t be published. This draft clears when you leave the page.</p>
        <label>Your rating<select name="stars" defaultValue={review?.stars || 5}>{[5,4,3,2,1].map(n => <option key={n} value={n}>{n} out of 5</option>)}</select></label>
        <label>Review<textarea name="text" required maxLength={500} rows={5} defaultValue={review?.text}
          placeholder="What did you like or dislike about this product?"
          onChange={e => e.target.setCustomValidity(e.target.value.trim() ? '' : 'Enter your review to preview it.')}/></label>
        <button className="primary">Preview review</button>
      </form>
    </Dialog>}
  </section>
}

export function Detail({ product }: {product: Product}) {
  const { add, cart, open, remember } = useShop()
  const [count, setCount] = useState(1)
  const tiers = volumeTiers(mode)
  const item = calcLine(product, count, mode)
  const activity = sampleActivity[product.handle]
  const trend = purchaseTrend(activity, mode)
  const saving = product.compareAt - product.price
  const remaining = MAX_QUANTITY - (cart[product.handle] || 0)
  const suggestions = related(catalog, product)
  const similar = suggestions.filter(p => p.category === product.category)
  useEffect(() => { remember(product.handle) }, [product.handle])
  useEffect(() => { setCount(n => Math.min(n, Math.max(1, remaining))) }, [remaining])
  return <>
    <Breadcrumbs><a href={departmentLink(product.category)}>{product.category}</a>
      <Icon name="right" size={13}/><span>{product.title}</span>
    </Breadcrumbs>
    <section className="product">
      <Gallery product={product}/>
      <div className="summary">
        <div className="summary-head"><span>{product.brand}</span><Favorite product={product}/></div>
        <h1>{product.title}</h1>
        <div className="product-activity">
          <a href="#reviews" className="jump"><Rating product={product}/>Read reviews</a>
          {trend && <div className="recent-buyers">
            <span>{trend}</span>
            <small>Sample data</small>
          </div>}
        </div>
        <div className="offer">
          <div>
            <Price product={product}/>
            <p className="muted">{mode === 'institution' ? 'Shortlist this item to include it in a quotation request.' : <>
              {saving > 0 && <><b>Save {money(saving)}</b> · </>}Sample price incl. taxes
            </>}</p>
          </div>
          {mode !== 'institution' && activity && activity.prices.length > 0 &&
            <PriceHistory product={product} changes={activity.prices} business={mode === 'business'}/>}
        </div>
        {mode === 'personal' && remaining > 0 && <ProductOffers product={product} quantity={count}/>}
        <div className="color">Colour <strong>{product.color}</strong></div>
        {tiers.length > 0 && <div className="tiers">
          <strong><Icon name="deal" size={17}/>Bulk discounts</strong>
          <div>{tiers.map(tier => <button key={tier.min} disabled={remaining < tier.min} className={tier.rate === item.rate ? 'selected' : ''} onClick={() => setCount(tier.min)}>
            {tier.min}+ units <b>{tier.rate}% off</b></button>)}</div>
        </div>}
        <div className="purchase">
          {remaining > 0 ? <>
            <Quantity count={count} change={setCount} max={remaining}/>
            <button className="primary" onClick={() => add(product, count)}><Icon name={mode === 'personal' ? 'cart' : 'plus'} size={20}/>{addLabel}</button>
          </> : <button className="primary" onClick={() => open('cart')}>Limit reached · View {basketName.toLowerCase()}</button>}
        </div>
        {remaining > 0 && item.rate > 0 &&
          <div role="status" className="volume-total">{money(item.total)} for {count} units <strong>Save an extra {money(item.saving)}</strong></div>}
        <section className="feature-summary">
          <div><h2>Key features</h2><a href="#details" className="jump">Full specifications<Icon name="down" size={14}/></a></div>
          <dl>{Object.entries(product.specs).slice(0,3).map(([label, value]) =>
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </section>
      </div>
    </section>
    <section className="section details" id="details">
      <div><h2>Product description</h2><p>{product.description}</p></div>
      <div><h2>Specifications</h2><dl>{Object.entries(product.specs).map(([key,value]) =>
        <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl></div>
    </section>
    <Reviews product={product}/>
    <div className={'recommended' + (similar.length === 1 ? ' single' : '')}>
      <Shelf title="Similar products" items={similar} />
      <Shelf title="You might also like" items={suggestions.filter(p => p.category !== product.category).slice(0,8)}/>
    </div>
  </>
}
