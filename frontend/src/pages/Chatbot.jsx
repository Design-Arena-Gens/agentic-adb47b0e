import { useState } from 'react'
import Card from '../components/Card'
import { chatbot } from '../services/api'

export default function Chatbot() {
  const [messages, setMessages] = useState([{ role: 'assistant', content: 'Namaste! Tell me a concern (e.g., acidity, cold)...' }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  async function send(e) {
    e.preventDefault()
    if (!input.trim()) return
    const userMsg = { role: 'user', content: input }
    setMessages(m => [...m, userMsg])
    setInput('')
    setLoading(true)
    try {
      const { reply } = await chatbot(userMsg.content)
      setMessages(m => [...m, { role: 'assistant', content: reply }])
    } catch {
      setMessages(m => [...m, { role: 'assistant', content: 'Sorry, something went wrong.' }])
    } finally { setLoading(false) }
  }

  return (
    <div className="container-page py-10 max-w-3xl">
      <Card title="Ayurveda Chatbot">
        <div className="space-y-3 mb-4 max-h-[50vh] overflow-y-auto pr-2">
          {messages.map((m, i) => (
            <div key={i} className={`p-3 rounded-lg ${m.role==='assistant' ? 'bg-ayu-sand' : 'bg-white border'}`}>
              <div className="text-xs text-ayu-ink/60 mb-1">{m.role==='assistant'?'AnnapurnaAI':'You'}</div>
              <div>{m.content}</div>
            </div>
          ))}
        </div>
        <form onSubmit={send} className="flex gap-2">
          <input className="input flex-1" value={input} onChange={e=>setInput(e.target.value)} placeholder="Type your message..." />
          <button className="btn-primary" disabled={loading}>{loading?'...':'Send'}</button>
        </form>
      </Card>
    </div>
  )
}
