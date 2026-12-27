import type { Buyer } from './types'

// These public examples only change the preview experience. They grant no access.
const samples = {
  personal: { name: 'Aditi Shah', label: 'Dubee customer' },
  business: { name: 'Neha Rao', label: 'Meridian Traders' },
  institution: { name: 'Vikram Das', label: 'Hillview College' },
} satisfies Record<Buyer, {name: string, label: string}>

const profileKey = 'dubee-demo-profile'

export function readProfile(): Buyer | null {
  try {
    const id = sessionStorage.getItem(profileKey)
    return id === 'personal' || id === 'business' || id === 'institution' ? id : null
  } catch {
    return null
  }
}

export const activeProfile = readProfile()
export const demoPrefix = (id: Buyer) => 'dubee-demo-' + id + '-'

function makeIdentity(type: Buyer, name: unknown, organisation: unknown) {
  const clean = (value: unknown) => typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''
  const display = clean(name)
  const label = type === 'personal' ? samples.personal.label : clean(organisation)
  if (!display || !label || display.length > 40 || label.length > 60) return null
  return { name:display, label }
}

function savedIdentity(type: Buyer) {
  try {
    const value = JSON.parse(sessionStorage.getItem(demoPrefix(type) + 'identity') || 'null')
    return makeIdentity(type, value?.name, value?.label)
  } catch { return null }
}

function profileFor(type: Buyer) {
  const saved = savedIdentity(type)
  const profile = {...samples[type], ...saved}
  const initials = profile.name.split(' ').slice(0,2).map(word => Array.from(word)[0]).join('').toUpperCase()
  return {...profile, initials, created: !!saved}
}

export const profiles = {
  personal: profileFor('personal'), business: profileFor('business'), institution: profileFor('institution'),
}

export function createDemoProfile(type: Buyer, name: string, organisation: string) {
  const identity = makeIdentity(type, name, organisation)
  if (!identity || savedIdentity(type)) return false
  try {
    sessionStorage.setItem(demoPrefix(type) + 'identity', JSON.stringify(identity))
    return true
  } catch { return false }
}

export function switchProfile(next: Buyer | null): boolean {
  try {
    if (activeProfile && activeProfile !== next) {
      for (const key of ['basket', 'wishlist', 'viewed', 'pincode']) {
        sessionStorage.removeItem(demoPrefix(activeProfile) + key)
      }
    }
    if (next) sessionStorage.setItem(profileKey, next)
    else sessionStorage.removeItem(profileKey)
    return true
  } catch {
    return false
  }
}

export function logOut() {
  if (!activeProfile || !switchProfile(null)) return false
  location.replace('/login?signedOut=1')
  return true
}
