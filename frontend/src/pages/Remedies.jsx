import { useEffect, useState } from 'react'
import { getRemedies, getRecommendations } from '../services/api'
import Card from '../components/Card'

export default function Remedies() {
  const [remedies, setRemedies] = useState([])
  const [disease, setDisease] = useState('')
  const [foods, setFoods] = useState([])

  useEffect(() => {
    (async () => {
      try { setRemedies(await getRemedies()) } catch {}
    })()
  }, [])

  async function onChangeDisease(e) {
    const d = e.target.value
    setDisease(d)
    if (d) {
      try { setFoods(await getRecommendations({ disease: d })) } catch {}
    } else {
      setFoods([])
    }
  }

  return (
    <div className="container-page py-10">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-2xl font-bold">Remedies</h2>
        <div className="flex items-center gap-3">
          <label className="text-sm">Disease</label>
          <select className="input" value={disease} onChange={onChangeDisease}>
            <option value="">Select</option>
            {Array.from(new Set(remedies.map(r=>r.disease))).map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      {foods.length > 0 && (
        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-3">Recommended Foods</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {foods.map((f,i)=>(
              <Card key={i}>
                <h4 className="font-semibold">{f.name}</h4>
                <p className="text-sm text-ayu-ink/70">{f.description}</p>
                <div className="text-xs text-ayu-ink/60 mt-2">Dosha: {f.dosha}</div>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {remedies.map((r, i) => (
          <Card key={i}>
            <div className="text-xs text-ayu-ink/60 mb-1">For: {r.disease}</div>
            <h3 className="font-semibold">{r.title}</h3>
            <p className="text-sm text-ayu-ink/70">{r.description}</p>
            <div className="mt-2">
              <div className="text-sm font-medium">Ingredients</div>
              <ul className="list-disc pl-5 text-sm text-ayu-ink/80">
                {r.ingredients.map((ing, idx)=>(<li key={idx}>{ing}</li>))}
              </ul>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
