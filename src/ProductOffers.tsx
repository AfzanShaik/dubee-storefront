import { useState } from 'react'
import { Dialog } from './Dialog'
import { Icon } from './Icon'
import { offerOptions, type OfferOption, type SampleOffer } from './offers'
import { money } from './store'
import type { Product } from './types'

const labels = {
  card: { title: 'Credit card', icon: 'card', summary: 'with a credit card' },
  upi: { title: 'UPI', icon: 'rupee', summary: 'with UPI' },
  welcome: { title: 'First order', icon: 'deal', summary: 'on your first order', code: 'FIRST750' },
} as const

function terms({id, minimum, rate, cap}: SampleOffer) {
  const discount = rate ? rate + '% off up to ' + money(cap) : money(cap) + ' off'
  switch (id) {
    case 'card': return discount + ' on purchases of ' + money(minimum) + ' or more. Pay in full with an eligible credit card. EMI excluded.'
    case 'upi': return discount + ' when you pay by UPI. The amount after any coupon must be at least ' + money(minimum) + '.'
    case 'welcome': return discount + ' your first order of ' + money(minimum) + ' or more with code ' + labels.welcome.code + '.'
  }
}

function describe(offer: OfferOption) {
  if (offer.id !== 'combined') return { ...labels[offer.id], terms: terms(offer) }
  const { coupon, payment } = offer
  const method = labels[payment.id]
  return {
    title: labels.welcome.code + ' + ' + method.title,
    icon: labels.welcome.icon,
    summary: method.summary + ' on your first order',
    terms: money(coupon.saving) + ' off your first order of ' + money(coupon.minimum) +
      ' or more. Save another ' + money(payment.saving) + ' ' + method.summary +
      ' (' + payment.rate + '% of ' + money(coupon.total) + ', up to ' + money(payment.cap) + ').',
  }
}

export function ProductOffers({product, quantity}: {product: Product, quantity: number}) {
  const [open, setOpen] = useState(false)
  const subtotal = product.price * quantity
  const options = offerOptions(subtotal)
  const count = options.filter(option => option.id !== 'combined').length
  const best = options[0]
  if (!best) return null
  const preview = describe(best)

  return <>
    <button className="offer-preview" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <Icon name={preview.icon} size={22}/>
      <span>
        <strong>Save {money(best.saving)} {preview.summary}</strong>
        <small>
          As low as <b>{money(best.total)}</b>{quantity > 1 && ' for ' + quantity + ' items'}
          <span> · Sample offer</span>
        </small>
      </span>
      <span>View {count === 1 ? 'offer' : count + ' offers'}<Icon name="right" size={16}/></span>
    </button>
    {open && <Dialog title="Sample offers" className="offers-dialog" close={() => setOpen(false)}>
      <div className="offer-product">
        <img src={product.images[0]} alt="" width="48" height="48"/>
        <div><strong>{product.title}</strong><p>{quantity} × {money(product.price)}</p></div>
        <strong>{money(subtotal)}</strong>
      </div>
      <p className="offer-note">
        {options.some(option => option.id === 'card') && options.some(option => option.id === 'upi') &&
          'Credit card and UPI offers can’t be combined. '}
        These examples won’t change your cart total.
      </p>
      {options.map(offer => {
        const details = describe(offer)
        return <section key={details.title} className="offer-option">
          <h3><Icon name={details.icon} size={19}/>{details.title}<span>Save {money(offer.saving)}</span></h3>
          <p>{details.terms}</p>
          <div>{offer === best ? 'Best price' : 'Offer price'}<strong>{money(offer.total)}</strong></div>
        </section>
      })}
    </Dialog>}
  </>
}
