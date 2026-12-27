import { useState } from 'react'
import { Dialog } from './Dialog'
import { Icon } from './Icon'
import { href, mode } from './session'

const advice = {
  personal: {
    tip: 'Is it a good deal? I’d compare today’s price with the 30-day low.',
    question: 'Where can I see the price history?',
    topic: 'price-history',
  },
  business: {
    tip: 'Buying extra for a discount? I’d check the order total as well as the price per unit.',
    question: 'How do bulk discounts work?',
    topic: 'bulk-discounts',
  },
  institution: {
    tip: 'To compare quotes fairly, I’d give each supplier the same model, quantity and delivery date.',
    question: 'How do I request a quote?',
    topic: 'create-rfq',
  },
}[mode]

export function Assistant() {
  const [visible, setVisible] = useState(false)
  return <>
    <button className="adviser-launcher" aria-label="Rubee, Dubee’s shopping adviser. AI chat coming soon"
      title="Rubee · Shopping help" aria-haspopup="dialog" aria-expanded={visible}
      onClick={() => setVisible(true)}>
      <img src="/shopping-adviser.svg" alt="" width="32" height="32"/>
    </button>
    {visible && <Dialog className="adviser-panel" title="Rubee" subtitle="Dubee’s shopping adviser" close={() => setVisible(false)}>
      <p className="adviser-tip">{advice.tip}</p>
      <nav className="adviser-help" aria-label="Shopping help">
        <a href={href('/support/' + advice.topic)}>{advice.question}<Icon name="right" size={16}/></a>
        <a href={href('/support/track-order')}>How do I track my order?<Icon name="right" size={16}/></a>
        <a href={href('/support')}><Icon name="help" size={19}/>Visit support centre<Icon name="arrow" size={17}/></a>
      </nav>
      <p className="adviser-status">AI chat coming soon</p>
    </Dialog>}
  </>
}
