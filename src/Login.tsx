import { useEffect, useState } from 'react'
import { activeProfile, createDemoProfile, profiles, switchProfile } from './demoProfile'
import { Icon } from './Icon'
import { modes } from './session'
import { buyerFrom, buyerUrl } from './store'
import type { Buyer } from './types'
import './login.css'

const icons = { personal: 'user', business: 'briefcase', institution: 'institution' } as const
const accountLinks = { ...modes, personal: 'Shop for myself' }
const signInHeadings = { personal: 'Sign in to Dubee', business: 'Business sign-in', institution: 'Institution sign-in' }
const signUpHeadings = { personal: 'Create account', business: 'Register your business', institution: 'Register your institution' }

function Registration({ type }: { type: Buyer }) {
  const [error, setError] = useState(false)
  const business = type === 'business'
  return <>
    {profiles[type].created ? <p className="login-info">You already have a demo account of this type in this tab. Sign in below or choose a different account.</p> :
      <form className="signup-form" autoComplete="off" onSubmit={event => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        if (createDemoProfile(type, String(data.get('displayName')), String(data.get('organisation') ?? ''))) {
          location.replace(buyerUrl('/login?created=1', type))
        } else {
          setError(true)
        }
      }}>
        <p className="login-info">Use sample details. Your demo profile is saved only in this tab.</p>
        <label>Display name
          <input name="displayName" placeholder="e.g. Anika Patel" required maxLength={40} pattern=".*\S.*" title="Enter a display name"/>
        </label>
        {type !== 'personal' && <label>{business ? 'Company name' : 'Institution name'}
          <input name="organisation" required maxLength={60} pattern=".*\S.*" title="Enter an organisation name"
            placeholder={business ? 'e.g. Summit Electronics' : 'e.g. Summit College'}/>
        </label>}
        {error && <p className="login-error" role="alert">We couldn’t save this profile. Allow browser storage or continue as a guest.</p>}
        <button type="submit" className="primary login-continue">Create demo account</button>
      </form>}
    <p className="account-prompt">Already have an account? <a href={buyerUrl('/login', type)}>Sign in</a></p>
  </>
}

export function Login({ register = false }: {register?: boolean}) {
  const selected = buyerFrom(location.search)
  const [notice] = useState(() => {
    if (activeProfile || register) return ''
    const params = new URLSearchParams(location.search)
    if (params.get('signedOut') === '1') return 'You’re signed out.'
    return params.get('created') === '1' && profiles[selected].created ? 'Demo account created. Sign in below.' : ''
  })
  const [error, setError] = useState(false)
  const profile = profiles[selected]
  const switching = activeProfile && activeProfile !== selected
  const firstName = profile.name.split(' ')[0]
  const action = switching ? 'Switch to ' + (selected === 'personal' ? 'my profile' : modes[selected]) :
    (activeProfile ? 'Continue' : 'Sign in') + (firstName.length <= 18 ? ' as ' + firstName : '')
  const heading = register ? signUpHeadings[selected] : activeProfile ? 'Switch profile' : signInHeadings[selected]
  const store = buyerUrl('/', activeProfile ?? selected)

  useEffect(() => {
    // Only the type of profile being previewed belongs in the address bar.
    window.history.replaceState(null, '', buyerUrl(register ? '/signup' : '/login', selected))
  }, [selected, register])

  function signIn() {
    if (!switchProfile(selected)) {
      setError(true)
      return
    }
    location.replace(buyerUrl('/', selected))
  }

  return <div className="login-page">
    <title>{heading + ' | Dubee Electronics'}</title>
    <a className="brand" href={store}><img src="/dubee.svg" alt="Dubee Electronics" width="160" height="40"/></a>
    <main className="login-content">
      {notice && <p role="status" className="logout-notice"><Icon name="check" size={17}/>{notice}</p>}
      <h1>{heading}</h1>
      {register ? <Registration type={selected} key={selected}/> : <>
        <div className="login-profile">
          <span className="profile-monogram" aria-hidden="true">{profile.initials}</span>
          <div><strong>{profile.name}</strong><p>{profile.label}</p></div>
        </div>
        <p className="login-info">{switching
          ? 'Switching profiles clears your current demo’s saved items and delivery PIN code.'
          : <><strong>Demo profile</strong> · No password needed. Logging out clears your shopping activity.</>}</p>
        {error && <p className="login-error" role="alert">We couldn’t start the demo. Allow browser storage or continue as a guest.</p>}
        <button className="primary login-continue" onClick={signIn}>{action}</button>
        {!activeProfile && <p className="account-prompt">New to Dubee? <a href={buyerUrl('/signup', selected)}>Create account</a></p>}
      </>}
      <nav className="profile-options" aria-label="Other account types">
        <p>{selected === 'personal' ? 'Buying for a business or institution?' : 'Looking for a different account?'}</p>
        <div>
          {(Object.keys(accountLinks) as Buyer[]).filter(type => type !== selected).map(type =>
            <a key={type} href={buyerUrl(register ? '/signup' : '/login', type)}>
              <Icon name={icons[type]} size={17}/>{accountLinks[type]}
            </a>
          )}
        </div>
      </nav>
    </main>
    <div className="login-links">
      <a href={store}><Icon name="left" size={15}/>{activeProfile ? 'Back to store' : 'Continue as guest'}</a>
      <a href={buyerUrl('/support', activeProfile ?? selected)}>Support centre</a>
    </div>
  </div>
}
