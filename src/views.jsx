import { useState } from 'react'
import { motion } from 'framer-motion'
import { shrink, hash, pay, notify, parse } from './lib'

const Page = ({ title, children }) => <section className="max-w-3xl mx-auto p-5 space-y-5"><h1 className="font-display text-5xl">{title}</h1>{children}</section>

export function Hero({ go }) {
  return <>
    <section className="relative h-svh overflow-hidden bg-gradient-to-br from-plum to-ink text-white">
      {/* Put hero.mp4 (and hero.jpg as its still) in /public */}
      <video className="kenburns absolute inset-0 size-full object-cover" src="/hero.mp4" poster="/hero.webp" autoPlay muted loop playsInline />
      <div className="absolute inset-0 bg-black/25" />
      <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5, duration: 1 }} className="absolute bottom-12 inset-x-0 text-center space-y-5 px-4">
        <h1 className="font-display text-5xl md:text-8xl">Dressed to the fingertips</h1>
        <button className="btn" onClick={() => go('book')}>Book an appointment</button>
      </motion.div>
    </section>
    <div className="overflow-hidden bg-plum text-white py-5 whitespace-nowrap font-display text-3xl">
      <div className="marquee inline-block">{'Clothing, hair, barbering, nails.\u2003\u2003'.repeat(8)}</div>
    </div>
  </>
}

export function Booking({ staff, user, bookings, setBookings, go }) {
  const [id, setId] = useState(''), [svc, setSvc] = useState(''), [date, setDate] = useState(''), [time, setTime] = useState('')
  const [note, setNote] = useState(''), [photo, setPhoto] = useState(''), [busy, setBusy] = useState(false), [msg, setMsg] = useState(''), [done, setDone] = useState(null)
  const pro = staff.find(s => s.id === id), services = pro ? parse(pro.services) : [], service = services.find(s => s.name === svc)
  const today = new Date().toLocaleDateString('en-CA')
  const mins = t => +t.slice(0, 2) * 60 + +t.slice(3)
  const free = t => service && new Date(`${date}T${t}`) > new Date() &&
    !bookings.some(b => b.staffId === id && b.date === date && mins(t) < mins(b.time) + b.mins && mins(b.time) < mins(t) + service.mins)
  const slots = Array.from({ length: 17 }, (_, i) => `${String(9 + (i >> 1)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)

  if (!user) return <Page title="Book a visit"><p>Sign in so we can send you your receipt.</p><button className="btn" onClick={() => go('account')}>Sign in</button></Page>

  async function book() {
    setBusy(true); setMsg('')
    try {
      const ref = await pay(user.email, service.price)
      const b = { ref, staffId: id, staff: pro.name, service: svc, price: service.price, mins: service.mins, date, time, note, photo, user: user.email, client: user.name, phone: user.phone }
      setBookings(list => [...list, b])
      const sent = pro.email && await notify({ to_email: pro.email, staff: pro.name, client: user.name, phone: user.phone, service: svc, when: `${date} ${time}`, price: `R${service.price}`, note: note || 'None', photo: photo ? 'Photo attached to booking in Admin' : 'None', reference: ref })
      setDone({ ...b, sent })
    } catch (e) { setMsg(e.message) }
    setBusy(false)
  }

  if (done) return <Page title="You're booked">
    <motion.div initial={{ rotateX: -90 }} animate={{ rotateX: 0 }} style={{ originY: 0 }} className="bg-white p-6 space-y-1">
      <p>{done.service} with {done.staff}</p><p>{done.date} at {done.time}</p><p>Paid R{done.price}. Reference {done.ref}</p>
      <p className="text-plum">{done.sent ? `${done.staff} has been emailed.` : `No email was sent to ${done.staff}. Please let the shop know.`}</p>
    </motion.div></Page>

  return <Page title="Book a visit">
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {staff.map(s => <motion.button key={s.id} whileHover={{ y: -6 }} whileTap={{ scale: 0.96 }} onClick={() => { setId(s.id); setSvc(''); setTime('') }} aria-pressed={id === s.id}
        className={`text-left p-3 border-2 bg-white ${id === s.id ? 'border-plum' : 'border-transparent'}`}>
        {s.photo && <img src={s.photo} alt="" className="aspect-square w-full object-cover" />}<p className="font-display text-2xl">{s.name}</p><p>{s.role}</p></motion.button>)}
    </div>
    {pro && <select aria-label="Service" value={svc} onChange={e => { setSvc(e.target.value); setTime('') }}><option value="">Choose a service</option>{services.map(s => <option key={s.name} value={s.name}>{s.name}, R{s.price}, {s.mins} min</option>)}</select>}
    {service && <input type="date" aria-label="Date" min={today} value={date} onChange={e => { setDate(e.target.value); setTime('') }} />}
    {service && date && <div className="flex flex-wrap gap-2">{slots.map(t => <button key={t} disabled={!free(t)} onClick={() => setTime(t)} className={`border px-3 py-2 disabled:opacity-25 ${time === t ? 'bg-plum text-white' : ''}`}>{t}</button>)}</div>}
    <textarea rows="3" placeholder="Describe the style you want" value={note} onChange={e => setNote(e.target.value)} />
    <label className="block">Add a reference photo<input type="file" accept="image/*" onChange={async e => e.target.files[0] && setPhoto(await shrink(e.target.files[0]))} /></label>
    {photo && <img src={photo} alt="Your reference" className="h-32" />}
    <button className="btn w-full" disabled={!service || !date || !time || busy} onClick={book}>{service ? `Pay R${service.price} and book` : 'Pay and book'}</button>
    <p role="alert">{msg}</p>
  </Page>
}

export function Account({ users, setUsers, user, setUid, bookings }) {
  const [f, setF] = useState({ name: '', phone: '', email: '', password: '' }), [msg, setMsg] = useState('')
  const field = (k, type = 'text') => <input type={type} placeholder={k[0].toUpperCase() + k.slice(1)} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} />
  async function enter(e) {
    e.preventDefault()
    const email = f.email.trim().toLowerCase(), pw = await hash(f.password), found = users.find(u => u.email === email)
    if (found) return found.pw === pw ? setUid(email) : setMsg('Wrong password.')
    if (!f.name || !f.phone || !email || f.password.length < 8) return setMsg('New here? Fill in every field, with a password of 8 or more characters.')
    setUsers([...users, { name: f.name, phone: f.phone, email, pw, photo: '' }]); setUid(email)
  }
  if (!user) return <Page title="Sign in or join"><form onSubmit={enter} className="space-y-3">{field('name')}{field('phone', 'tel')}{field('email', 'email')}{field('password', 'password')}<button className="btn">Continue</button><p role="alert">{msg}</p></form></Page>
  const setPhoto = async file => { const photo = await shrink(file, 300); setUsers(users.map(u => u.email === user.email ? { ...u, photo } : u)) }
  return <Page title={user.name}>
    {user.photo && <img src={user.photo} alt="Your profile" className="size-32 rounded-full object-cover" />}
    <label className="block">Change profile picture<input type="file" accept="image/*" onChange={e => e.target.files[0] && setPhoto(e.target.files[0])} /></label>
    <h2 className="font-display text-2xl">Your appointments</h2>
    {bookings.filter(b => b.user === user.email).map(b => <p key={b.ref}>{b.date} {b.time}: {b.service} with {b.staff}, R{b.price}</p>)}
    <button className="btn" onClick={() => setUid(null)}>Sign out</button>
  </Page>
}

const blank = { id: '', name: '', role: 'Barber', email: '', photo: '', services: '' }
export function Admin({ staff, setStaff, bookings }) {
  const [ok, setOk] = useState(false), [f, setF] = useState(blank)
  const pin = import.meta.env.VITE_ADMIN_PIN
  if (!ok) return <Page title="Admin"><input type="password" placeholder="Admin PIN, then press Enter" onKeyDown={e => e.key === 'Enter' && pin && e.target.value === pin && setOk(true)} /></Page>
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const save = () => {
    if (!f.name || !parse(f.services).length) return alert('Add a name and at least one service like: Fade | 180 | 45')
    setStaff(f.id ? staff.map(s => s.id === f.id ? f : s) : [...staff, { ...f, id: String(Date.now()) }]); setF(blank)
  }
  return <Page title="Team and services">
    {staff.map(s => <div key={s.id} className="flex gap-4 bg-white p-3"><p className="flex-1">{s.name}, {s.role}</p><button onClick={() => setF(s)}>Edit</button><button onClick={() => confirm(`Remove ${s.name}?`) && setStaff(staff.filter(x => x.id !== s.id))}>Delete</button></div>)}
    <input placeholder="Name" value={f.name} onChange={set('name')} />
    <select value={f.role} onChange={set('role')}><option>Barber</option><option>Hairdresser</option><option>Nail designer</option></select>
    <input type="email" placeholder="Email for booking notices" value={f.email} onChange={set('email')} />
    <textarea rows="4" placeholder="One service per line: Name | price in rand | minutes" value={f.services} onChange={set('services')} />
    <label className="block">Photo<input type="file" accept="image/*" onChange={async e => e.target.files[0] && setF({ ...f, photo: await shrink(e.target.files[0]) })} /></label>
    <button className="btn" onClick={save}>{f.id ? 'Save changes' : 'Add team member'}</button>
    <h2 className="font-display text-2xl">Bookings</h2>
    {bookings.map(b => <div key={b.ref} className="bg-white p-3"><p>{b.date} {b.time}: {b.client} ({b.phone}), {b.service} with {b.staff}</p><p>{b.note}</p>{b.photo && <img src={b.photo} alt="Reference" className="h-40" />}</div>)}
  </Page>
}
