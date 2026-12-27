import { useEffect } from 'react'
import { byHandle } from './catalog'
import { categories } from './types'
import { ShoppingSession } from './session'
import { Header, Footer } from './Chrome'
import { Home } from './Home'
import { Empty } from './Products'
import { Detail } from './Detail'
import { Results } from './Results'
import { Panels } from './Panels'
import { Orders, Tracking } from './OrderViews'
import { demoOrders } from './orders'
import { Support } from './Support'
import { faqs } from './faq'
import { Login } from './Login'
import { Checkout } from './Checkout'
import { activeProfile, readProfile } from './demoProfile'

function page() {
  const path = location.pathname.replace(/\/+$/, '')
  const [, section, key] = path.split('/')
  if (!path) return { title: 'Shop mobiles, laptops and electronics online', content: <Home/> }
  if (path === '/support') return { title: 'Support centre', content: <Support/> }
  if (section === 'support' && path.split('/').length === 3) {
    const article = faqs.find(faq => faq.slug === key)
    if (article) return { title: article.question, content: <Support article={article}/> }
  }
  if (path === '/orders' || (section === 'orders' && key && path.split('/').length === 3)) {
    const now = Date.now()
    const orders = demoOrders(now)
    if (!key) return { title: 'My orders', content: <Orders orders={orders} now={now}/> }
    const order = orders.find(entry => entry.id === key.toUpperCase())
    return { title: order ? 'Order #' + order.id : 'Order not found', content: <Tracking order={order} now={now}/> }
  }
  if (path === '/search' || path === '/wishlist') return { title: section === 'wishlist' ? 'My wishlist' : 'Search results', content: <Results/> }
  if (path.split('/').length === 3 && section === 'collections') {
    const category = categories.find(c => c.toLowerCase() === key)
    if (category || key === 'all' || key === 'deals') return {
      title: category || (key === 'all' ? 'All products' : 'Top deals'), content: <Results collection={key}/>
    }
  }
  if (path.split('/').length === 3 && section === 'products') {
    const item = byHandle(key)
    if (item) return { title: item.title, content: <Detail product={item}/> }
  }
  return { title: 'Page not found', content: <Empty title="Page not found" text="Check the link or browse our full range of electronics."/> }
}

export default function App() {
  const accountPage = /^\/(login|signup)\/?$/.exec(location.pathname)?.[1]
  const checkout = /^\/checkout\/?$/.test(location.pathname)
  useEffect(() => {
    // Back can restore saved items from before logout, even after signing in again.
    function restore(event: PageTransitionEvent) {
      if (event.persisted && (accountPage || checkout || activeProfile || readProfile())) location.reload()
    }
    window.addEventListener('pageshow', restore)
    return () => window.removeEventListener('pageshow', restore)
  }, [accountPage, checkout])
  if (accountPage) return <Login register={accountPage === 'signup' && !activeProfile}/>
  if (checkout) return <ShoppingSession><Checkout/><Panels editingCheckout/></ShoppingSession>
  const { title, content } = page()
  return <ShoppingSession>
    <title>{title + ' | Dubee Electronics'}</title>
    <Header/>
    <main id="content" className="wrap">{content}</main>
    <Footer/>
    <Panels/>
  </ShoppingSession>
}
