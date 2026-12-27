import { useEffect, useRef, useState } from 'react'
import { byHandle } from './catalog'
import { checkoutPricing, type PaymentMethod } from './checkoutPricing'
import { activeProfile, profiles } from './demoProfile'
import { Dialog } from './Dialog'
import { Icon } from './Icon'
import { href, mode, useShop } from './session'
import { money } from './store'
import './checkout.css'

const delivery = [
  { name: 'Standard delivery', timing: '3–5 business days', cost: 0 },
  { name: 'Express delivery', timing: '1–2 business days', cost: 99 },
]
const methods = {
  upi: { name: 'UPI', icon: 'rupee' },
  card: { name: 'Credit card', icon: 'card' },
  cod: { name: 'Cash on delivery', icon: 'truck' },
} as const
const methodIds = Object.keys(methods) as PaymentMethod[]
const customer = profiles[activeProfile ?? 'personal'].name

function AddressPicker({addresses, current, close}: {
  addresses: string[], current: number, close: (choice: number) => void
}) {
  const [choice, setChoice] = useState(current)
  return <Dialog title="Delivery address" className="address-picker" close={() => close(current)}>
    <p>Choose a sample address for this checkout.</p>
    <div className="checkout-choices">
      {addresses.map((text, index) => <label key={text}>
        <input type="radio" name="address" checked={choice === index} onChange={() => setChoice(index)}/>
        <span><strong>{index === 0 ? 'Home' : 'Office'}</strong><small>{text}</small></span>
      </label>)}
    </div>
    <button className="primary" onClick={() => close(choice)}>Use this address</button>
  </Dialog>
}

function CheckoutHeader({confirmed}: {confirmed: boolean}) {
  const { open } = useShop()
  return <header className="checkout-header">
    <div>
      <a className="brand" href={href('/')}><img src="/dubee.svg" width="156" height="39" alt="Dubee Electronics"/></a>
      {mode === 'personal' && <nav aria-label="Checkout progress">
        {confirmed ? <span>Cart</span> : <button onClick={() => open('cart')}>Cart</button>}
        <Icon name="right" size={14}/><span aria-current={confirmed ? undefined : 'step'}>Checkout</span>
        <Icon name="right" size={14}/><span aria-current={confirmed ? 'step' : undefined}>Confirmation</span>
      </nav>}
      <a className="text-button" href={href('/support')}><Icon name="help" size={18}/>Support centre</a>
    </div>
  </header>
}

function EmptyCheckout() {
  const { update } = useShop()
  const example = byHandle('jbl-flip-7')!
  return <main className="empty checkout-empty">
    <Icon name="bag" size={42}/>
    {mode === 'personal' ? <>
      <h1>Your cart is empty</h1>
      <p>Add a product to check out or try the demo with a {example.title}.</p>
      <a className="primary" href="/collections/all">Browse products<Icon name="arrow" size={18}/></a>
      <button className="text-button" onClick={() => update(example.handle, 1)}>Add a sample item</button>
    </> : <>
      <h1>{mode === 'business' ? 'Business estimates' : 'Institutional quotes'}</h1>
      <p>{mode === 'business' ? 'Use your estimate to review bulk pricing.' : 'Use your shortlist to request a quotation.'}</p>
      <a className="primary" href={href('/')}>Back to store</a>
    </>}
  </main>
}

function RetailCheckout({confirmed, confirm}: {confirmed: boolean, confirm: () => void}) {
  const {cart, open, pin} = useShop()
  const [address, setAddress] = useState(0)
  const [picking, setPicking] = useState(false)
  const [shipping, setShipping] = useState(0)
  const [selection, setSelection] = useState<{method: PaymentMethod, useCoupon: boolean}>()
  const heading = useRef<HTMLHeadingElement>(null)
  const addresses = [
    pin ? '14, Lakeview Apartments, PIN ' + pin : '14, Lakeview Apartments, Indiranagar, Bengaluru, Karnataka 560038',
    '3rd Floor, Maple Business Park, HITEC City, Hyderabad, Telangana 500081',
  ]
  const lines = Object.entries(cart).map(([handle, qty]) => ({product:byHandle(handle)!, qty}))
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0)
  const price = checkoutPricing(subtotal, selection)
  const { method, couponApplied, choices } = price
  const shippingCost = delivery[shipping].cost
  const total = (Math.round(price.total * 100) + shippingCost * 100) / 100

  useEffect(() => {
    if (confirmed) {
      heading.current?.focus({preventScroll:true})
      window.scrollTo({top:0, behavior:'instant'})
    }
  }, [confirmed])

  return <main className="checkout-main">
    <div className="checkout-details">
      {confirmed && <div className="checkout-success"><Icon name="check" size={32}/></div>}
      <h1 ref={heading} tabIndex={-1}>{confirmed ? 'Sample order confirmed' : 'Checkout'}</h1>
      <p className="checkout-intro">{confirmed
        ? 'No order was placed and no payment was taken. Your cart is still available.'
        : 'Demo checkout with sample addresses and payment methods.'}</p>
      {!confirmed && <a className="checkout-jump" href="#checkout-summary">
        <span>View order summary<Icon name="down" size={15}/></span><strong>{money(total)}</strong>
      </a>}
      <section className="checkout-address">
        <div className="checkout-section-head">
          <h2>Delivery address</h2>
          {!confirmed && <button onClick={() => setPicking(true)} aria-label="Change address">Change</button>}
        </div>
        <div className="checkout-destination">
          <Icon name="pin" size={20}/>
          <div><strong>{customer}</strong> · {address === 0 ? 'Home' : 'Office'}<p>{addresses[address]}</p></div>
        </div>
      </section>
      {picking && <AddressPicker addresses={addresses} current={address} close={choice => { setAddress(choice); setPicking(false) }}/>}
      {confirmed ? <dl className="checkout-receipt">
        <div><dt>Delivery</dt><dd>{delivery[shipping].name}</dd></div>
        <div><dt>Payment method</dt><dd>{methods[method].name}</dd></div>
      </dl> : <>
        <fieldset className="checkout-group">
          <legend>Delivery options</legend>
          <div className="checkout-choices">
            {delivery.map((option, index) => <label key={option.name}>
              <input type="radio" name="delivery" checked={shipping === index} onChange={() => setShipping(index)}/>
              <span><strong>{option.name}</strong><small>{option.timing}</small></span>
              <b>{option.cost ? money(option.cost) : 'Free'}</b>
            </label>)}
          </div>
        </fieldset>
        <fieldset className="checkout-group">
          <legend>Payment method</legend>
          <div className="checkout-choices checkout-methods">
            {methodIds.map(id => {
              const saving = method === id ? price.couponSaving + price.paymentSaving : choices[id].saving
              return <label key={id}>
                <input type="radio" name="payment" checked={method === id}
                  onChange={() => setSelection({method:id, useCoupon:true})}/>
                <Icon name={methods[id].icon} size={19}/>
                <strong>{methods[id].name}</strong>
                {saving > 0 && <b>Save {money(saving)}</b>}
              </label>
            })}
          </div>
        </fieldset>
      </>}
    </div>
    <aside aria-label="Order summary" className="checkout-summary" id="checkout-summary">
      <div className="checkout-section-head">
        <h2>Order summary</h2>
        {!confirmed && <button onClick={() => open('cart')}>Edit cart</button>}
      </div>
      <div className="checkout-items">
        {lines.map(({product, qty}) => <article key={product.handle}>
          <img src={product.images[0]} alt="" width="64" height="64"/>
          <div><strong>{product.title}</strong><p>{product.color} · Qty {qty}</p></div>
          <b>{money(product.price * qty)}</b>
        </article>)}
      </div>
      {!confirmed && choices[method].canUseCoupon && <div className="checkout-coupon">
        <Icon name="deal" size={19}/>
        <div><strong>FIRST750{couponApplied && ' applied'}</strong><p>₹750 off your first order</p></div>
        <button aria-label={couponApplied ? 'Remove coupon' : 'Apply coupon'}
          onClick={() => setSelection({method, useCoupon:!couponApplied})}>{couponApplied ? 'Remove' : 'Apply'}</button>
      </div>}
      <dl className="checkout-breakdown">
        <div><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
        {price.couponSaving > 0 && <div className="deduction"><dt>Coupon · FIRST750</dt><dd>−{money(price.couponSaving)}</dd></div>}
        {price.paymentSaving > 0 && <div className="deduction"><dt>{methods[method].name} discount</dt><dd>−{money(price.paymentSaving)}</dd></div>}
        <div><dt>Delivery</dt><dd>{shippingCost ? money(shippingCost) : 'Free'}</dd></div>
      </dl>
      <div className="checkout-total" role="status" aria-atomic="true">
        <div>Total<small>Inclusive of taxes</small></div><strong>{money(total)}</strong>
      </div>
      {confirmed ? <a href="/" className="primary">Continue shopping<Icon name="arrow" size={18}/></a> : <>
        <button className="primary" onClick={confirm}>Confirm demo order<Icon name="arrow" size={18}/></button>
        <p className="checkout-note">No payment will be taken. This is a demo order.</p>
      </>}
    </aside>
  </main>
}

export function Checkout() {
  const {cart} = useShop()
  const [confirmed, setConfirmed] = useState(false)
  return <>
    <title>{(confirmed ? 'Sample order confirmed' : 'Checkout') + ' | Dubee Electronics'}</title>
    <CheckoutHeader confirmed={confirmed}/>
    {mode === 'personal' && Object.keys(cart).length > 0
      ? <RetailCheckout confirmed={confirmed} confirm={() => setConfirmed(true)}/>
      : <EmptyCheckout/>}
  </>
}
