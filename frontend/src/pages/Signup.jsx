import { useState } from 'react'
import { signup } from '../services/api'
import { Link, useNavigate } from 'react-router-dom'
import Card from '../components/Card'

export default function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const { token } = await signup({ name, email, password, age: Number(age)||undefined, gender })
      localStorage.setItem('token', token)
      navigate('/profile-setup')
    } catch (e) {
      setError('Signup failed. Email may already exist.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-page py-12 max-w-md">
      <Card title="Create your account">
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-sm">Name</label>
            <input className="input mt-1" value={name} onChange={e=>setName(e.target.value)} required />
          </div>
          <div>
            <label className="text-sm">Email</label>
            <input className="input mt-1" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="text-sm">Password</label>
            <input className="input mt-1" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm">Age</label>
              <input className="input mt-1" type="number" value={age} onChange={e=>setAge(e.target.value)} />
            </div>
            <div>
              <label className="text-sm">Gender</label>
              <select className="input mt-1" value={gender} onChange={e=>setGender(e.target.value)}>
                <option value="">Select</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
          </div>
          {error && <div className="text-red-600 text-sm">{error}</div>}
          <button className="btn-primary w-full" disabled={loading}>{loading ? 'Creating...' : 'Sign up'}</button>
          <div className="text-sm text-center">Have an account? <Link to="/login" className="text-ayu-leaf font-medium">Login</Link></div>
        </form>
      </Card>
    </div>
  )
}
