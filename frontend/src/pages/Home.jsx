import { useEffect, useState } from 'react'
import { getFeaturedFoods, getRemedyOfTheDay } from '../services/api'
import Card from '../components/Card'
import { Link } from 'react-router-dom'

export default function Home() {
  const [foods, setFoods] = useState([])
  const [remedy, setRemedy] = useState(null)

  useEffect(() => {
    (async () => {
      try {
        const [f, r] = await Promise.all([getFeaturedFoods(), getRemedyOfTheDay()])
        setFoods(f)
        setRemedy(r)
      } catch { /* ignore */ }
    })()
  }, [])

  return (
    <>
      <section className="container-page py-12 md:py-16">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-ayu-ink leading-tight">
              Discover Ancient Foods for Modern Health
            </h1>
            <p className="mt-4 text-ayu-ink/70 max-w-prose">
              Personalized recommendations rooted in Ayurveda. Nourish balance with sattvic meals,
              seasonal wisdom, and simple daily rituals.
            </p>
            <div className="mt-6 flex gap-3">
              <Link to="/signup" className="btn-primary">Get Started</Link>
              <Link to="/remedies" className="btn-primary bg-white text-ayu-leaf border border-ayu-leaf hover:bg-ayu-leaf hover:text-white">Explore Remedies</Link>
            </div>
          </div>
          <div className="card p-6 bg-ayu-cream">
            <img alt="Ayurvedic food" src="https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1200&auto=format&fit=crop" className="rounded-lg" />
          </div>
        </div>
      </section>

      <section className="container-page py-10">
        <h2 className="text-2xl font-bold mb-5">Featured Foods</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {foods.map((f, i) => (
            <Card key={i} className="overflow-hidden">
              <div className="h-28 bg-ayu-leaf/10 rounded-md mb-3"></div>
              <h3 className="font-semibold">{f.name}</h3>
              <p className="text-sm text-ayu-ink/70 line-clamp-3">{f.description}</p>
              <div className="mt-3 text-xs text-ayu-ink/60">Dosha: {f.dosha}</div>
            </Card>
          ))}
        </div>
      </section>

      <section className="container-page py-10">
        <h2 className="text-2xl font-bold mb-3">Remedy of the Day</h2>
        {remedy && (
          <Card>
            <div className="flex items-start justify-between gap-6">
              <div>
                <h3 className="text-xl font-semibold">{remedy.title}</h3>
                <p className="text-ayu-ink/70">{remedy.description}</p>
                <div className="mt-2 text-sm"><span className="font-medium">For:</span> {remedy.disease}</div>
              </div>
              <Link to="/remedies" className="btn-primary">See All</Link>
            </div>
          </Card>
        )}
      </section>

      <section className="container-page py-10">
        <h2 className="text-2xl font-bold mb-3">About Ayurveda</h2>
        <div className="card p-6">
          <p className="text-ayu-ink/80 max-w-3xl">
            Ayurveda balances the three doshas?Vata, Pitta, and Kapha?through personalized diet and lifestyle.
            Simple, seasonal foods and mindful routines restore vitality. AnnapurnaAI applies these timeless
            principles to guide your daily choices.
          </p>
        </div>
      </section>
    </>
  )
}
