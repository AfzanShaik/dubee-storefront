import { useState } from 'react'
import { catalog, byHandle } from './catalog'
import { mode, useShop } from './session'
import { money, selectProducts, discount } from './store'
import { Breadcrumbs, Empty, ProductCard } from './Products'
import { Icon } from './Icon'
import { categories } from './types'

const prices = [10000,25000,50000,75000,100000]

export function Results({ collection }: { collection?: string }) {
  const { wishlist } = useShop()
  const [filters, setFilters] = useState(() => new URLSearchParams(location.search))
  const [showFilters, setShowFilters] = useState(false)
  const saved = location.pathname === '/wishlist'
  const query = filters.get('q')?.trim()
  const category = categories.find(c => c.toLowerCase() === collection)
  const deals = collection === 'deals'
  const heading = saved ? 'My wishlist' : deals ? 'Top deals' : category || (query ? 'Results for “' + query + '”' : 'All products')
  const source = saved ? wishlist.map(id => byHandle(id)!) : deals ? catalog.filter(p => discount(p) >= 15)
    .sort((a,b) => discount(b) - discount(a)) : catalog.filter(p => !category || p.category === category)
  const options = selectProducts(source, new URLSearchParams({ q: query || '' }))
  const brands = [...new Set(options.map(p => p.brand))].sort()
  const choices = categories.filter(c => options.some(p => p.category === c))
  const products = selectProducts(source, filters)
  const active = [...filters].filter(([key]) => ['category', 'brand', 'max', 'stars'].includes(key))
  function commit(next: URLSearchParams) {
    setFilters(next)
    window.history.replaceState(null, '', location.pathname + (next.size ? '?' + next : ''))
  }
  function change(key: string, value: string, multi = false) {
    const next = new URLSearchParams(filters)
    if (!multi) next.delete(key)
    if (multi && next.has(key, value)) next.delete(key, value)
    else if (value) next.append(key, value)
    commit(next)
  }
  function reset() {
    const next = new URLSearchParams(filters)
    active.forEach(([key]) => next.delete(key))
    commit(next)
  }
  function choicesFor(name: string, key: string, values: string[]) {
    if (values.length < 2) return null
    return <fieldset><legend>{name}</legend>{values.map(value => <label key={value}>
      <input type="checkbox" checked={filters.has(key, value)} onChange={() => change(key, value, true)}/>{value}
    </label>)}</fieldset>
  }
  const sort = <label className="select-sort">Sort by
    <select aria-label="Sort by" value={filters.get('sort') || ''} onChange={e => change('sort', e.target.value)}>
      <option value="">{deals ? 'Highest discount' : query ? 'Relevance' : 'Featured'}</option>
      {mode !== 'institution' && <><option value="low">Price low to high</option><option value="high">Price high to low</option>
        {!deals && <option value="saving">Highest discount</option>}</>}
      <option value="rating">Highest rated</option>
    </select></label>

  return <section className="results">
    <Breadcrumbs>{saved ? 'Wishlist' : category || (query ? 'Search' : heading)}</Breadcrumbs>
    <div className="results-heading"><div><h1>{heading}</h1>
      <p role="status">{products.length} product{products.length === 1 ? '' : 's'}</p></div>
      {!!options.length && !saved && <div className="result-tools">
        <button className="secondary mobile-filter" aria-expanded={showFilters} onClick={() => setShowFilters(!showFilters)}>
          <Icon name="filter" size={17}/>Filters {active.length || ''}
        </button>{sort}
      </div>}
    </div>
    {options.length === 0 ? <Empty title={saved ? 'Your wishlist is empty' : 'No products found'}
      text={saved ? 'Tap the heart on a product to save it for later.' : 'Check the spelling or search by brand or model number.'}/> :
    <div className={'results-layout' + (saved ? ' wide' : '')}>
      {!saved && <aside className={'filters' + (showFilters ? ' showing' : '')}>
        <div><h2>Filters</h2><button className="text-button" onClick={reset} disabled={!active.length}>Clear all</button></div>
        {choicesFor('Category','category',choices)}
        {choicesFor('Brand','brand',brands)}
        {mode !== 'institution' && <fieldset><legend>Maximum price</legend>
          <select aria-label="Maximum price" value={filters.get('max') || ''} onChange={e => change('max',e.target.value)}>
            <option value="">Any price</option>
            {prices.map(n => <option key={n} value={n}>Up to {money(n)}</option>)}
          </select></fieldset>}
        <fieldset><legend>Customer rating</legend>
          {['4.5','4'].map(n => <label key={n}><input type="radio" name="stars" checked={filters.has('stars', n)} onChange={() => change('stars',n)}/>
            <Icon name="star" size={14} fill/>{n} &amp; above</label>)}
          <label><input type="radio" name="stars" checked={!filters.get('stars')} onChange={() => change('stars','')}/>Any rating</label>
        </fieldset>
        <button className="primary mobile-filter" onClick={() => setShowFilters(false)}>Show {products.length} {products.length === 1 ? 'product' : 'products'}</button>
      </aside>}
      <div>
        {active.length > 0 && <div className="chosen">{active.map(([key, value]) =>
          <button key={key+value} onClick={() => change(key,value,true)}>
            {key === 'max' ? 'Up to ' + money(+value) : key === 'stars' ? value + ' stars & above' : value}<Icon name="close" size={14}/>
          </button>)}</div>}
        {products.length ? <div className="grid">{products.map(p => <ProductCard product={p} key={p.handle}/>)}</div> :
          <div className="empty"><h2>No products match your filters</h2><button className="secondary" onClick={reset}>Clear filters</button></div>}
      </div>
    </div>}
  </section>
}
