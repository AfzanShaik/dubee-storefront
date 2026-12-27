import { useState, type FormEvent } from 'react'
import { Dialog } from './Dialog'
import { byHandle, departments } from './catalog'
import { basketName, deliveryLabel, mode, useShop, productLink, departmentLink, href, modes } from './session'
import { money, calcLine, draft } from './store'
import { Empty, Quantity } from './Products'
import { Icon } from './Icon'
import { activeProfile, logOut, profiles } from './demoProfile'

function Cart({editingCheckout}: {editingCheckout: boolean}) {
  const { cart, update, open } = useShop()
  const [review, setReview] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const rfq = mode === 'institution'
  const personal = mode === 'personal'
  const lines = Object.entries(cart).map(([key, n]) => calcLine(byHandle(key)!, n, mode))
  const base = lines.reduce((sum, line) => sum + line.quantity * line.product.price, 0)
  const total = lines.reduce((sum, line) => sum + line.total, 0)
  const next = rfq ? 'Create RFQ' : 'Create estimate'
  const reviewTitle = rfq ? 'Request for quotation' : 'Bulk order estimate'
  const emptyHint = {
    personal: 'Add items to your cart to review them before checkout.',
    business: 'Add products to see bulk discounts and estimate your total.',
    institution: 'Shortlist products to create a request for quotation (RFQ).',
  }[mode]
  function download(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (mode === 'personal') return
    const fields = new FormData(e.currentTarget)
    const details = [...fields].map(([key, value]) => key + ' — ' + String(value).trim()).join('\n')
    const file = new Blob([draft(mode, details, lines)], {type: 'text/plain;charset=utf-8'})
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download = rfq ? 'dubee-institution-rfq.txt' : 'dubee-business-estimate.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    setDownloaded(true)
  }
  return <Dialog title={review ? reviewTitle : basketName} close={() => open(null)} className="drawer">
    {lines.length === 0 ? <Empty title={mode === 'business' ? 'Start a new estimate' : 'Your ' + basketName.toLowerCase() + ' is empty'} text={emptyHint}/> :
      <div className="basket">
        <div className="basket-lines">{lines.map(({product, quantity, total, rate}) =>
          <article key={product.handle}>
            <a href={productLink(product)}><img src={product.images[0]} alt={product.title}/></a>
            <div>
              <a href={productLink(product)}>{product.title}</a>
              <p>{product.color} {review ? ' · Qty ' + quantity : ''}</p>
              {!review && <Quantity count={quantity} change={n => update(product.handle, n)}/>}
            </div>
            <div>
              {!rfq && <strong>{money(total)}</strong>}
              {!rfq && rate > 0 && <small>{rate}% off</small>}
              {!review && <button className="icon-button" aria-label={'Remove ' + product.title} onClick={() => update(product.handle,0)}><Icon name="trash" size={18}/></button>}
            </div>
          </article>
        )}</div>
        {!rfq && <div className="bill">
          {base > total && <>
            <p>Subtotal<span>{money(base)}</span></p>
            <p className="savings">Bulk discount<span>−{money(base-total)}</span></p>
          </>}
          <p>Estimated total<strong>{money(total)}</strong></p>
        </div>}
        {!review ? <>
          {rfq && <p className="muted">Create a request for quotation (RFQ) with these items and quantities.</p>}
          {personal ? (editingCheckout
            ? <button className="primary" onClick={() => open(null)}>Done</button>
            : <a className="primary" href="/checkout">Proceed to checkout<Icon name="arrow" size={19}/></a>)
            : <button className="primary" onClick={() => setReview(true)}>{next}<Icon name="arrow" size={19}/></button>}
          {!editingCheckout && <button className="text-button" onClick={() => open(null)}>{personal ? 'Continue shopping' : 'Continue browsing'}</button>}
        </> : <>
          <form className="form" onSubmit={download} onChange={() => setDownloaded(false)}>
            <p>{rfq ? 'Download your RFQ to share with suppliers. We won’t send it on your behalf.' : 'Download a price estimate to share with your team. This won’t place an order.'}</p>
            <label>{rfq ? 'Institution name' : 'Company name'}<input name={rfq ? 'Institution' : 'Company'} required pattern=".*\S.*" maxLength={100}/></label>
            {rfq && <label>Project name<input name="Project" required pattern=".*\S.*" maxLength={100}/></label>}
            <label>Contact name<input name="Contact" required pattern=".*\S.*" maxLength={100}/></label>
            <label>Work email address<input name="Email" required type="email"/></label>
            <label>Delivery city<input name="Delivery city" required pattern=".*\S.*" maxLength={100}/></label>
            <button className="primary"><Icon name="download" size={19}/>Download {rfq ? 'RFQ' : 'estimate'}</button>
            {downloaded && <p role="status">Download started. {rfq ? 'Your RFQ hasn’t been sent.' : 'No order has been placed.'}</p>}
          </form>
          <button className="text-button" onClick={() => setReview(false)}>Back to {basketName.toLowerCase()}</button>
        </>}
      </div>}
  </Dialog>
}

function Account() {
  const { open, pin, wishlist } = useShop()
  const [logoutFailed, setLogoutFailed] = useState(false)
  return <Dialog title="My account" className="account-panel" close={() => open(null)}>
    {activeProfile ? <div className="account-identity">
      <span className="profile-monogram" aria-hidden="true">{profiles[activeProfile].initials}</span>
      <div>
        <strong>{profiles[activeProfile].name}</strong>
        <p>{activeProfile === 'personal' ? 'Demo profile' : profiles[activeProfile].label + ' · ' + modes[activeProfile]}</p>
      </div>
    </div> : <div className="guest-account">
      <a className="primary" href="/login">Sign in</a>
      <p className="account-prompt">New to Dubee? <a href="/signup">Create account</a></p>
    </div>}
    <nav className="account-shortcuts" aria-label="Account shortcuts">
      <a href={href('/orders')}><Icon name="box" size={21}/>My orders<Icon name="right" size={16}/></a>
      <a href={href('/wishlist')}>
        <Icon name="heart" size={21}/>Wishlist
        {wishlist.length > 0 && <span>{wishlist.length} {wishlist.length === 1 ? 'item' : 'items'}</span>}
        <Icon name="right" size={16}/>
      </a>
      <button onClick={() => open('location')}><Icon name="pin" size={21}/>{deliveryLabel(pin)}<Icon name="right" size={16}/></button>
      <a href={href('/support')}><Icon name="help" size={21}/>Support centre<Icon name="right" size={16}/></a>
      {activeProfile && <a href={href('/login')}><Icon name="people" size={21}/>Switch profile<Icon name="right" size={16}/></a>}
    </nav>
    {activeProfile && <button className="logout-button" onClick={() => setLogoutFailed(!logOut())}>
      <Icon name="logout" size={20}/>Log out
    </button>}
    {logoutFailed && <p role="alert">We couldn’t log you out. Close this tab to end the demo.</p>}
  </Dialog>
}

export function Panels({editingCheckout = false}: {editingCheckout?: boolean}) {
  const { panel, open, pin, setLocation } = useShop()
  if (!panel) return null
  if (panel === 'cart') return <Cart editingCheckout={editingCheckout}/>
  if (panel === 'profile') return <Account/>
  const title = panel === 'location' ? 'Delivery location' : 'All categories'
  return <Dialog title={title} close={() => open(null)} className={panel === 'departments' ? 'drawer from-left' : ''}>
    {panel === 'departments' && <div className="menu-list">
      {departments.map(({ category, featured }) => <a key={category} href={departmentLink(category)}>
        <img src={featured.images[0]} alt=""/>{category}<Icon name="right" size={15}/>
      </a>)}
      <a href={departmentLink('all')}>Shop all products<Icon name="arrow" size={18}/></a>
      <a href={href('/#launches')} onClick={() => open(null)}>Launches<Icon name="spark" size={18}/></a>
      <a href={href('/support')}>Support centre<Icon name="help" size={18}/></a>
    </div>}
    {panel === 'location' && <form className="form" onSubmit={e => {
      e.preventDefault()
      setLocation(String(new FormData(e.currentTarget).get('pin')))
    }}>
      <p>Save your PIN code on this device. This preview can’t check delivery availability.</p>
      <label>Delivery PIN code<input name="pin" inputMode="numeric" pattern="[1-9][0-9]{5}" title="Enter a valid 6-digit Indian PIN code" required maxLength={6} defaultValue={pin} placeholder="Enter your 6-digit PIN code"/></label>
      <button className="primary">Save PIN code</button>
      {pin && <button className="text-button" type="button" onClick={() => setLocation('')}>Remove PIN code</button>}
    </form>}
  </Dialog>
}
