import { useRef, useState, type KeyboardEvent } from 'react'
import { Icon } from './Icon'
import { buyerUrl, selectProducts, money } from './store'
import { basketName, deliveryLabel, departmentLink, href, mode, modes, productLink, useShop } from './session'
import { byHandle, catalog } from './catalog'
import { categories, type Buyer } from './types'
import { activeProfile, profiles } from './demoProfile'

function Search() {
  const { history } = useShop()
  const input = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState(new URLSearchParams(location.search).get('q') || '')
  const [show, setShow] = useState(false)
  const query = value.trim()
  const matches = query
    ? selectProducts(catalog, new URLSearchParams({q: query})).slice(0,5)
    : history.map(id => byHandle(id)!)
  const expanded = show && (query.length > 0 || matches.length > 0)

  function navigate(event: KeyboardEvent<HTMLFormElement>) {
    if (!expanded) return
    if (event.key === 'Escape') {
      event.preventDefault()
      input.current?.focus()
      setShow(false)
      return
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const links = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('.suggestions a, .suggestions button'))
    const next = links.indexOf(event.target as HTMLElement) + (event.key === 'ArrowDown' ? 1 : -1)
    if (next < 0) input.current?.focus()
    else links[Math.min(next, links.length - 1)]?.focus()
  }

  return <form role="search" action="/search" className="search" autoComplete="off"
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setShow(false) }}
    onKeyDown={navigate}>
    {mode !== 'personal' && <input type="hidden" name="buyer" value={mode}/>}
    <input ref={input} name="q" type="search" aria-label="Search products" placeholder="Search products or brands" value={value}
      aria-controls={expanded ? 'search-suggestions' : undefined}
      onFocus={() => setShow(true)} onClick={() => setShow(true)} onChange={e => { setValue(e.target.value); setShow(true) }}/>
    <button aria-label="Search"><Icon name="search" size={22}/></button>
    {expanded && <div className="suggestions" id="search-suggestions" key={query ? 'matches' : 'recent'}>
      {!query && <h2><Icon name="clock" size={17}/>Recently viewed</h2>}
      {matches.map(p => <a key={p.handle} href={productLink(p)}>
        <img src={p.images[0]} width="44" height="44" alt=""/>{p.title}
        {mode !== 'institution' && <strong>{money(p.price)}</strong>}
      </a>)}
      {query && <button>{matches.length ? 'View all results' : 'Search'} for “{query}”<Icon name="arrow" size={17}/></button>}
    </div>}
  </form>
}

function BuyerLinks() {
  return <nav className="buyers" aria-label="Shopping mode">
    {(Object.keys(modes) as Buyer[]).map(key =>
      <a key={key} href={buyerUrl(activeProfile && key !== activeProfile ? '/login' : location.pathname + location.search, key)}
        aria-current={key === mode ? 'true' : undefined}>
        {modes[key]}
      </a>)}
  </nav>
}

export function Header() {
  const { cart, wishlist, pin, open } = useShop()
  const units = Object.values(cart).reduce((sum, n) => sum + n, 0)
  return <header>
    <a href="#content" className="skip">Skip to content</a>
    <div className="utility">
      <div className="wrap">
        <BuyerLinks/>
        <div className="utility-links">
          <button onClick={() => open('location')}><Icon name="pin" size={15}/>{deliveryLabel(pin)}<Icon name="down" size={12}/></button>
          <a href={href('/support')} aria-label="Support centre"><Icon name="help" size={15}/><span>Support<span className="support-long"> centre</span></span></a>
        </div>
      </div>
    </div>
    <div className="masthead wrap">
      <button className="mobile-nav icon-button" aria-label="All categories" onClick={() => open('departments')}><Icon name="menu"/></button>
      <a className="brand" href={href('/')}><img width="170" height="43" src="/dubee.svg" alt="Dubee Electronics"/></a>
      <Search/>
      <div className="tools">
        <button onClick={() => open('profile')} aria-label="My account">
          {activeProfile ? <><span className="profile-monogram">{profiles[activeProfile].initials}</span><span>{profiles[activeProfile].name.split(' ')[0]}</span></>
            : <><Icon name="user" size={23}/><span>Account</span></>}
        </button>
        <a href={href('/orders')} aria-label="My orders" aria-current={location.pathname === '/orders' ? 'page' : undefined}><Icon name="box" size={23}/><span>Orders</span></a>
        <a href={href('/wishlist')} aria-label="Wishlist" className="wishlist-link"><Icon name="heart" size={23}/><span>Wishlist</span>{wishlist.length > 0 && <b>{wishlist.length}</b>}</a>
        <button onClick={() => open('cart')} aria-label={basketName + ', ' + units + (units === 1 ? ' item' : ' items')}>
          <Icon name="cart" size={24}/><span>{basketName}</span><b>{units}</b>
        </button>
      </div>
    </div>
    <div className="nav-wrap"><nav aria-label="Departments" className="departments wrap">
      <button onClick={() => open('departments')}><Icon name="menu" size={19}/>All categories</button>
      <a href={href('/#launches')} className="launch-link"><Icon name="spark" size={17}/>Launches</a>
      {categories.map(c => <a key={c} href={departmentLink(c)} aria-current={location.pathname === '/collections/' + c.toLowerCase() ? 'page' : undefined}>{c}</a>)}
      {mode !== 'institution' && <a className="deals" href={departmentLink('deals')}><Icon name="deal" size={18}/>Deals</a>}
    </nav></div>
  </header>
}

export function Footer() {
  return <footer><div className="wrap">
    <div className="footer-main">
      <a className="brand" href={href('/')}><img src="/dubee.svg" alt="Dubee Electronics" width="152" height="38"/></a>
      <BuyerLinks/>
      <div><a href={departmentLink('all')}>All products</a><a href={href('/orders')}>My orders</a><a href={href('/wishlist')}>Wishlist</a>
        <a href={href('/support')}>Support centre</a></div>
    </div>
    <div className="legal"><span>© Dubee Electronics</span><span>Store preview · Prices, reviews and orders are examples. No payments are taken.</span></div>
  </div></footer>
}
