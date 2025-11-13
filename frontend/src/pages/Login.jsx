import { useState } from 'react'
import { login } from '../services/api'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Card from '../components/Card'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  async function onSubmit(e) {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const { token } = await login({ email, password })
      localStorage.setItem('token', token)
      const redirectTo = location.state?.from?.pathname || '/dashboard'
      navigate(redirectTo)
    } catch (e) {
      setError('Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-page py-12 max-w-md">
      <Card title="Login to AnnapurnaAI">
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-sm">Email</label>
            <input className="input mt-1" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="text-sm">Password</label>
            <input className="input mt-1" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
          </div>
          {error && <div className="text-red-600 text-sm">{error}</div>}
          <button className="btn-primary w-full" disabled={loading}>{loading ? 'Signing in...' : 'Login'}</button>
          <div className="text-sm text-center">No account? <Link to="/signup" className="text-ayu-leaf font-medium">Sign up</Link></div>
        </form>
      </Card>
    </div>
  )
}
