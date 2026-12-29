import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { useStore, seed } from './lib'
import { Hero, Booking, Account, Admin } from './views'
import './index.css'

function App() {
  const [page, setPage] = useState('home')
  const [staff, setStaff] = useStore('staff', seed)
  const [users, setUsers] = useStore('users', [])
  const [uid, setUid] = useStore('uid', null)
  const [bookings, setBookings] = useStore('bookings', [])
  const user = users.find(u => u.email === uid)
  const go = p => { setPage(p); window.scrollTo(0, 0) }
  const props = { staff, setStaff, users, setUsers, user, setUid, bookings, setBookings, go }
  return (
    <MotionConfig reducedMotion="user">
      <header className={`z-20 w-full grid grid-cols-3 items-center p-4 ${page === 'home' ? 'absolute text-white' : 'border-b border-ink/10'}`}>
        <nav className="flex gap-4"><button onClick={() => go('book')}>Book</button></nav>
        <button onClick={() => go('home')} className="font-display text-3xl text-center">Maison</button>
        <nav className="flex gap-4 justify-end items-center">
          <button onClick={() => go('admin')}>Admin</button>
          <button onClick={() => go('account')} className="flex gap-2 items-center">
            {user?.photo && <img src={user.photo} alt="" className="size-8 rounded-full object-cover" />}{user ? 'Profile' : 'Sign in'}
          </button>
        </nav>
      </header>
      <AnimatePresence mode="wait">
        <motion.main key={page} initial={{ opacity: 0, clipPath: 'inset(8% 0 0 0)' }} animate={{ opacity: 1, clipPath: 'inset(0% 0 0 0)' }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
          {page === 'home' && <Hero {...props} />}
          {page === 'book' && <Booking {...props} />}
          {page === 'account' && <Account {...props} />}
          {page === 'admin' && <Admin {...props} />}
        </motion.main>
      </AnimatePresence>
    </MotionConfig>
  )
}
createRoot(document.getElementById('root')).render(<App />)
