import { createContext, useContext, useState, type ReactNode } from 'react'
import { catalog, byHandle } from './catalog'
import { buyerFrom, buyerUrl, readBasket, MAX_QUANTITY } from './store'
import { activeProfile, demoPrefix } from './demoProfile'
import type { Product, Basket } from './types'

export const mode = activeProfile ?? buyerFrom(location.search)
export const modes = { personal: 'Shop', business: 'Business', institution: 'Institutions' }
export const href = (target: string) => buyerUrl(target, mode)
export const productLink = (p: Product) => href('/products/' + p.handle)
export const departmentLink = (category: string) => href('/collections/' + category.toLowerCase())
export const basketName = { personal: 'Cart', business: 'Estimate', institution: 'Shortlist' }[mode]
export const addLabel = { personal: 'Add to cart', business: 'Add to estimate', institution: 'Add to shortlist' }[mode]
export const deliveryLabel = (pin: string) => pin ? 'Deliver to ' + pin : 'Set delivery PIN code'
export type Panel = 'cart' | 'location' | 'profile' | 'departments'
const prefix = activeProfile ? demoPrefix(activeProfile) : 'dubee-' + mode + '-'

function read(key: string) {
  try { return (activeProfile ? sessionStorage : localStorage).getItem(prefix + key) ?? '' } catch { return '' }
}
function save(key: string, value: string) {
  try { (activeProfile ? sessionStorage : localStorage).setItem(prefix + key, value) } catch { /* Storage is optional in private browsing. */ }
}
function handles(key: string) {
  return read(key).split(',').filter(id => byHandle(id))
}

function useShoppingState() {
  const [cart, setCart] = useState(() => readBasket(read('basket'), catalog))
  const [wishlist, setWishlist] = useState(() => handles('wishlist'))
  const [history, setHistory] = useState(() => handles('viewed'))
  const [pin, setPin] = useState(() => read('pincode'))
  const [panel, open] = useState<Panel | null>(null)

  function update(id: string, count: number) {
    const next: Basket = { ...cart }
    if (count < 1) delete next[id]
    else next[id] = Math.min(count, MAX_QUANTITY)
    setCart(next)
    save('basket', JSON.stringify(next))
  }
  function add(p: Product, count = 1) {
    update(p.handle, (cart[p.handle] || 0) + count)
    open('cart')
  }
  function toggle(id: string) {
    const next = wishlist.includes(id) ? wishlist.filter(item => item !== id) : [id, ...wishlist]
    setWishlist(next)
    save('wishlist', next.join(','))
  }
  function setLocation(value: string) {
    setPin(value)
    save('pincode', value)
    open(null)
  }
  function remember(id: string) {
    const next = [id, ...history.filter(item => item !== id)].slice(0, 10)
    setHistory(next)
    save('viewed', next.join(','))
  }
  return { cart, wishlist, history, toggle, add, update, pin, setLocation, panel, open, remember }
}

const Context = createContext<ReturnType<typeof useShoppingState> | null>(null)
export const useShop = () => useContext(Context)!
export function ShoppingSession({children}: {children: ReactNode}) {
  return <Context.Provider value={useShoppingState()}>{children}</Context.Provider>
}
