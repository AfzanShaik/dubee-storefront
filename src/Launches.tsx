import { useEffect, useRef, useState } from 'react'
import { byHandle } from './catalog'
import { upcoming } from './upcoming'
import { departmentLink, productLink } from './session'
import { Dialog } from './Dialog'
import { Icon } from './Icon'
import type { Product } from './types'

type Preview = typeof upcoming[number]
type Launch = Preview | { product: Product, title: string, image: string, handle: string, feature: string }

function arrival(handle: string, feature: string): Launch {
  const product = byHandle(handle)!
  return { product, handle, title: product.title, feature, image: product.images[0] }
}

const arrivals = [
  arrival('apple-watch-series-11', '46 mm GPS · Always-On Retina display'),
  arrival('jbl-flip-7', 'Portable Bluetooth speaker · IP68'),
  arrival('gopro-hero13-black', '5.3K video · HyperSmooth stabilisation'),
  arrival('apple-airpods-pro-3', 'Active noise cancellation · MagSafe case'),
]

function Showcase({ title, slides, delay }: { title: string, slides: Launch[], delay: number }) {
  const rail = useRef<HTMLDivElement>(null)
  const direction = useRef(1)
  const [active, setActive] = useState(0)
  const [preview, setPreview] = useState<Preview>()
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [inView, setInView] = useState(false)

  function show(index: number) {
    const strip = rail.current!
    const target = (index + slides.length) % slides.length
    strip.scrollTo({left: target * strip.clientWidth})
  }

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    function stop() { if (motion.matches) setPlaying(false) }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= .35), { threshold: .35 })
    observer.observe(rail.current!)
    motion.addEventListener('change', stop)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', stop)
    }
  }, [])

  useEffect(() => {
    if (!playing || !inView || preview) return
    const timer = window.setInterval(() => {
      const strip = rail.current!
      if (document.hidden || document.querySelector('dialog[open]') || strip.matches(':hover, :focus-within, :active')) return
      // Reverse at either end instead of racing back across the whole row.
      if (active === slides.length - 1) direction.current = -1
      if (active === 0) direction.current = 1
      show(active + direction.current)
    }, delay)
    return () => window.clearInterval(timer)
  }, [active, delay, playing, inView, preview, slides])

  return <section className="launch-showcase" aria-label={title} aria-roledescription="carousel">
    <div className="section-head">
      <h2>{title}</h2>
      <div className="launch-controls">
        <button className="arrow" aria-label="Previous launch" onClick={() => show(active-1)}><Icon name="left" size={16}/></button>
        <button className="arrow" aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} onClick={() => setPlaying(!playing)}>
          <Icon name={playing ? 'pause' : 'play'} fill size={15}/>
        </button>
        <button className="arrow" aria-label="Next launch" onClick={() => show(active+1)}><Icon name="right" size={16}/></button>
      </div>
    </div>
    <div className="launch-window">
      <div ref={rail} className="launch-rail" aria-live={playing ? 'off' : 'polite'}
        onScroll={e => {
          const strip = e.currentTarget
          setActive(Math.max(0, Math.min(slides.length - 1, Math.round(strip.scrollLeft / strip.clientWidth))))
        }}>
        {slides.map((slide,i) =>
          <div key={slide.handle} className="launch-card" inert={active !== i}>
            <div>
              <span className="launch-tag">{'product' in slide ? 'New at Dubee' : 'Coming soon'}</span>
              <h3>{slide.title}</h3>
              <p>{slide.feature}</p>
              {'product' in slide ?
                <a href={productLink(slide.product)} className="launch-action" aria-label={'View ' + slide.title}>
                  View product <Icon name="arrow" size={18}/>
                </a> :
                <button className="launch-action" aria-label={'Preview ' + slide.title} aria-haspopup="dialog" onClick={() => setPreview(slide)}>
                  Preview launch <Icon name="arrow" size={18}/>
                </button>}
            </div>
            <img src={slide.image} alt="" loading="lazy" width="220" height="200"/>
          </div>)}
      </div>
      <div className="launch-dots">
        {slides.map((slide,i) => <button key={slide.handle} aria-label={'Show ' + slide.title}
          aria-pressed={i === active} onClick={() => show(i)}/>)}
      </div>
    </div>
    {preview && <Dialog title={preview.title} close={() => setPreview(undefined)} className="launch-preview">
      <img src={preview.image} alt={preview.title} width="240" height="205"/>
      <strong>Coming soon to Dubee</strong>
      <p>{preview.description}</p>
      <p className="muted">This is a sample launch. Pre-orders aren’t available.</p>
      <a href={departmentLink(preview.category)} className="secondary">Explore {preview.category.toLowerCase()}<Icon name="arrow" size={17}/></a>
    </Dialog>}
  </section>
}

export function Launches() {
  const section = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (location.hash === '#launches') section.current?.scrollIntoView({behavior:'instant'})
  }, [])
  return <div id="launches" className="launches section" ref={section}>
    <Showcase title="New launches" slides={arrivals} delay={4500}/>
    <Showcase title="Upcoming launches" slides={upcoming} delay={6300}/>
    <p className="launch-note">Sample line-up for the Dubee store preview.</p>
  </div>
}
