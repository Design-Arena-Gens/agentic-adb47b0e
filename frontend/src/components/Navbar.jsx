import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'

export default function Navbar() {
  const navigate = useNavigate()
  const [authed, setAuthed] = useState(false)

  useEffect(() => {
    setAuthed(!!localStorage.getItem('token'))
    const onStorage = () => setAuthed(!!localStorage.getItem('token'))
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  function logout() {
    localStorage.removeItem('token')
    navigate('/')
    setAuthed(false)
  }

  return (
    <nav className="bg-white/80 backdrop-blur sticky top-0 z-40 border-b border-ayu-sand">
      <div className="container-page flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-ayu-leaf/15 grid place-items-center">
            <span className="text-ayu-leaf font-bold">?</span>
          </div>
          <span className="font-semibold text-ayu-ink">AnnapurnaAI</span>
        </Link>
        <div className="flex items-center gap-6 text-sm">
          <Link to="/" className="hover:text-ayu-leaf">Home</Link>
          <Link to="/dashboard" className="hover:text-ayu-leaf">Dashboard</Link>
          <Link to="/remedies" className="hover:text-ayu-leaf">Remedies</Link>
          <Link to="/chatbot" className="hover:text-ayu-leaf">Chatbot</Link>
          {!authed ? (
            <Link to="/login" className="btn-primary !py-1.5">Login</Link>
          ) : (
            <button onClick={logout} className="btn-primary !py-1.5 bg-ayu-earth hover:bg-ayu-leaf">Logout</button>
          )}
        </div>
      </div>
    </nav>
  )
}
