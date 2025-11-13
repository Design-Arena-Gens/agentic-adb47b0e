import { useEffect, useState } from 'react'
import Card from '../components/Card'
import { getProfile, saveProfile } from '../services/api'
import { useNavigate } from 'react-router-dom'

export default function ProfileSetup() {
  const [heightCm, setHeightCm] = useState('')
  const [weightKg, setWeightKg] = useState('')
  const [activityLevel, setActivityLevel] = useState('Moderate')
  const [diseases, setDiseases] = useState([])
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    (async () => {
      try {
        const p = await getProfile()
        if (p) {
          if (p.heightCm) setHeightCm(String(p.heightCm))
          if (p.weightKg) setWeightKg(String(p.weightKg))
          if (p.activityLevel) setActivityLevel(p.activityLevel)
          if (Array.isArray(p.diseases)) setDiseases(p.diseases)
        }
      } catch { }
    })()
  }, [])

  function toggleDisease(d) {
    setDiseases(prev => prev.includes(d) ? prev.filter(x=>x!==d) : [...prev, d])
  }

  async function onSubmit(e) {
    e.preventDefault()
    setSaving(true)
    try {
      await saveProfile({ heightCm: Number(heightCm)||0, weightKg: Number(weightKg)||0, activityLevel, diseases })
      navigate('/dashboard')
    } finally { setSaving(false) }
  }

  const diseaseOptions = ['acidity','cold','cough','fever','anemia','gut issues','diabetes','hypertension']

  return (
    <div className="container-page py-10 max-w-2xl">
      <Card title="Complete your profile">
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm">Height (cm)</label>
              <input className="input mt-1" type="number" value={heightCm} onChange={e=>setHeightCm(e.target.value)} />
            </div>
            <div>
              <label className="text-sm">Weight (kg)</label>
              <input className="input mt-1" type="number" value={weightKg} onChange={e=>setWeightKg(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-sm">Activity Level</label>
            <select className="input mt-1" value={activityLevel} onChange={e=>setActivityLevel(e.target.value)}>
              <option>Sedentary</option>
              <option>Light</option>
              <option>Moderate</option>
              <option>Active</option>
            </select>
          </div>
          <div>
            <label className="text-sm">Diseases/Conditions</label>
            <div className="grid sm:grid-cols-2 gap-2 mt-2">
              {diseaseOptions.map(d => (
                <label key={d} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={diseases.includes(d)} onChange={()=>toggleDisease(d)} />
                  <span>{d}</span>
                </label>
              ))}
            </div>
          </div>
          <button className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save and Continue'}</button>
        </form>
      </Card>
    </div>
  )
}
