import { useState } from 'react'
import { topics, faqs, findFaqs, type FAQ } from './faq'
import { Icon } from './Icon'
import { Breadcrumbs } from './Products'
import { href } from './session'
import { activeProfile } from './demoProfile'

const icons = ['truck', 'cart', 'bag', 'box', 'heart'] as const
const articleLink = (faq: FAQ) => href('/support/' + faq.slug)

function Questions({ articles }: { articles: FAQ[] }) {
  return <ul className="support-questions">
    {articles.map(faq => <li key={faq.slug}>
      <a href={articleLink(faq)}>{faq.question}<Icon name="right" size={17}/></a>
    </li>)}
  </ul>
}

function Answer({ article }: { article: FAQ }) {
  const related = faqs.filter(faq => faq.topic === article.topic && faq.slug !== article.slug)
  const { link } = article
  const accountLink = link?.path === '/login' || link?.path === '/signup'
  return <div className="support-article">
    <Breadcrumbs><a href={href('/support')}>Support centre</a><Icon name="right" size={13}/><span>{article.topic}</span></Breadcrumbs>
    <article>
      <h1>{article.question}</h1>
      <p>{article.answer}</p>
      {activeProfile && link?.path === '/signup' ?
        <p>You’re signed in. Select My account → Log out before creating another demo profile.</p> :
        link && <a className="primary" href={accountLink && !activeProfile ? link.path : href(link.path)}>
          {activeProfile && accountLink ? 'Switch profile' : link.label}<Icon name="arrow" size={18}/>
        </a>}
    </article>
    <h2>Related questions</h2>
    <Questions articles={related}/>
    <a className="text-button" href={href('/support')}><Icon name="left" size={16}/>Back to support centre</a>
  </div>
}

export function Support({ article }: { article?: FAQ }) {
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState<FAQ['topic']>()
  if (article) return <Answer article={article}/>

  const results = findFaqs(query, topic)
  const searching = !!query.trim()
  function reset() {
    setQuery('')
    setTopic(undefined)
  }

  return <div className="support-page">
    <Breadcrumbs>Support centre</Breadcrumbs>
    <section className="support-banner">
      <h1>How can we help?</h1>
      <form role="search" aria-label="Support" onSubmit={event => {
        event.preventDefault()
        if (searching && results.length) location.assign(articleLink(results[0]))
      }}>
        <Icon name="search" size={21}/>
        <input type="search" aria-label="Search support" placeholder="Search help topics" maxLength={150}
          value={query} onChange={event => setQuery(event.target.value)}/>
        <button className="primary" aria-label="Open the closest answer" disabled={!searching || !results.length}>
          <span>Find answer</span><Icon name="arrow" size={18}/>
        </button>
      </form>
      <div className="support-shortcuts">
        <span>Quick links</span>
        <a href={href('/support/track-order')}>Track an order</a>
        <a href={href('/support/returns')}>Returns</a>
        <a href={href('/support/bulk-discounts')}>Bulk discounts</a>
      </div>
    </section>
    <div className="support-body">
      <aside>
        <h2>Browse by topic</h2>
        <div role="group" aria-label="Support topics">
          <button aria-pressed={!topic} onClick={() => setTopic(undefined)}><Icon name="dashboard" size={18}/>All topics</button>
          {topics.map((name,i) => <button key={name} aria-pressed={name === topic} onClick={() => setTopic(name)}>
            <Icon name={icons[i]} size={18}/>{name}
          </button>)}
        </div>
      </aside>
      <section>
        <h2 aria-live="polite">{searching ? results.length ? results.length + (results.length === 1 ? ' answer' : ' answers') : 'No answers found'
          : topic || 'Frequently asked questions'}</h2>
        {results.length ? <Questions articles={results}/> : <div className="support-empty">
          <p>Try a shorter search such as “tracking”, “PIN code” or “RFQ”.</p>
          <button className="secondary" onClick={reset}>Clear search</button>
        </div>}
      </section>
    </div>
  </div>
}
