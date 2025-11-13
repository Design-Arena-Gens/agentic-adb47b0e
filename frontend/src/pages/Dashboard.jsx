import { useEffect, useMemo, useState } from 'react'
import Card from '../components/Card'
import { getStats, saveStats } from '../services/api'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'

export default function Dashboard() {
  const [stats, setStats] = useState([])
  const [form, setForm] = useState({ waterIntakeMl: '', calories: '', sleepHours: '', weightKg: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  async function load() {
    setLoading(true)
    try { setStats(await getStats()) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    try {
      await saveStats({
        waterIntakeMl: Number(form.waterIntakeMl)||0,
        calories: Number(form.calories)||0,
        sleepHours: Number(form.sleepHours)||0,
        weightKg: Number(form.weightKg)||0
      })
      setForm({ waterIntakeMl: '', calories: '', sleepHours: '', weightKg: '' })
      await load()
    } finally { setSaving(false) }
  }

  const latest = stats[stats.length - 1] || {}
  const healthScore = useMemo(() => {
    let score = 50
    if (latest.sleepHours >= 7) score += 10
    if (latest.waterIntakeMl >= 2000) score += 10
    if (latest.calories >= 1500 && latest.calories <= 2200) score += 10
    if (latest.weightKg) score += 5
    return Math.min(100, score)
  }, [latest])

  return (
    <div className="container-page py-8">
      <h2 className="text-2xl font-bold mb-5">Your Dashboard</h2>
      <div className="grid md:grid-cols-4 gap-4">
        <Card title="Health Score">
          <div className="text-3xl font-extrabold text-ayu-leaf">{healthScore}</div>
          <div className="text-sm text-ayu-ink/60">Based on your latest entries</div>
        </Card>
        <Card title="Water Intake">
          <div className="text-2xl font-bold">{latest.waterIntakeMl || 0} ml</div>
        </Card>
        <Card title="Calories">
          <div className="text-2xl font-bold">{latest.calories || 0}</div>
        </Card>
        <Card title="Sleep">
          <div className="text-2xl font-bold">{latest.sleepHours || 0} h</div>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mt-6">
        <Card title="Weight Trend">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats} margin={{ top: 10, right: 20, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" hide/>
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="weightKg" stroke="#6B8A5E" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title="Calories Trend">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats} margin={{ top: 10, right: 20, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" hide/>
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="calories" stroke="#8B6B4A" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-8">
        <Card title="Add Today's Stats">
          <form onSubmit={submit} className="grid md:grid-cols-5 gap-4">
            <div>
              <label className="text-sm">Water (ml)</label>
              <input className="input mt-1" type="number" value={form.waterIntakeMl} onChange={e=>setForm(f=>({...f, waterIntakeMl: e.target.value}))} />
            </div>
            <div>
              <label className="text-sm">Calories</label>
              <input className="input mt-1" type="number" value={form.calories} onChange={e=>setForm(f=>({...f, calories: e.target.value}))} />
            </div>
            <div>
              <label className="text-sm">Sleep (h)</label>
              <input className="input mt-1" type="number" value={form.sleepHours} onChange={e=>setForm(f=>({...f, sleepHours: e.target.value}))} />
            </div>
            <div>
              <label className="text-sm">Weight (kg)</label>
              <input className="input mt-1" type="number" value={form.weightKg} onChange={e=>setForm(f=>({...f, weightKg: e.target.value}))} />
            </div>
            <div className="flex items-end">
              <button className="btn-primary w-full" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
