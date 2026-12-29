import { useEffect, useState } from 'react'
const env = import.meta.env

// Demo storage: this browser only. Swap for a real database before launch.
export function useStore(key, initial) {
  const [v, set] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) ?? initial } catch { return initial } })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)) } catch { alert('Browser storage is full. Use a smaller photo.') } }, [key, v])
  return [v, set]
}

export const shrink = (file, max = 600) => new Promise((ok, fail) => {
  const img = new Image()
  img.onload = () => {
    const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas')
    c.width = img.width * s; c.height = img.height * s
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    ok(c.toDataURL('image/jpeg', 0.75))
  }
  img.onerror = fail
  img.src = URL.createObjectURL(file)
})

export const hash = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('')

export const pay = (email, rand) => new Promise((ok, fail) => {
  if (!env.VITE_PAYSTACK_KEY) return confirm(`Demo payment of R${rand}. No money moves. Continue?`) ? ok('DEMO-' + Date.now()) : fail(Error('Payment cancelled'))
  if (!window.PaystackPop) return fail(Error('Payment did not load. Check your connection.'))
  window.PaystackPop.setup({ key: env.VITE_PAYSTACK_KEY, email, amount: rand * 100, currency: 'ZAR',
    callback: r => ok(r.reference), onClose: () => fail(Error('Payment cancelled')) }).openIframe()
})

export async function notify(params) {
  if (!env.VITE_EMAILJS_KEY) return false
  try {
    const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service_id: env.VITE_EMAILJS_SERVICE, template_id: env.VITE_EMAILJS_TEMPLATE, user_id: env.VITE_EMAILJS_KEY, template_params: params }) })
    return r.ok
  } catch { return false }
}

export const seed = [
  { id: '1', name: 'Thabo', role: 'Barber', email: '', photo: '', services: 'Fade | 180 | 45\nBeard trim | 90 | 20' },
  { id: '2', name: 'Lerato', role: 'Hairdresser', email: '', photo: '', services: 'Silk press | 450 | 90\nBraids | 700 | 180' },
  { id: '3', name: 'Naledi', role: 'Nail designer', email: '', photo: '', services: 'Gel set | 300 | 60\nNail art | 420 | 90' },
]
export const parse = s => s.split('\n').map(l => l.split('|').map(x => x.trim())).filter(a => a[0] && +a[1] > 0).map(([name, price, mins]) => ({ name, price: +price, mins: +mins || 30 }))
