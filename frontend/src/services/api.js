import axios from 'axios'

const api = axios.create({ baseURL: '' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export async function signup(payload) {
  const { data } = await api.post('/api/auth/signup', payload)
  return data
}
export async function login(payload) {
  const { data } = await api.post('/api/auth/login', payload)
  return data
}
export async function getMe() {
  const { data } = await api.get('/api/me')
  return data
}
export async function getProfile() {
  const { data } = await api.get('/api/profile')
  return data
}
export async function saveProfile(payload) {
  const { data } = await api.post('/api/profile', payload)
  return data
}
export async function getStats() {
  const { data } = await api.get('/api/stats')
  return data
}
export async function saveStats(payload) {
  const { data } = await api.post('/api/stats', payload)
  return data
}
export async function getFeaturedFoods() {
  const { data } = await api.get('/api/foods/featured')
  return data
}
export async function getRemedies() {
  const { data } = await api.get('/api/remedies')
  return data
}
export async function getRemedyOfTheDay() {
  const { data } = await api.get('/api/remedy-of-the-day')
  return data
}
export async function getRecommendations(params) {
  const query = new URLSearchParams(params).toString()
  const { data } = await api.get(`/api/recommendations?${query}`)
  return data
}
export async function chatbot(message) {
  const { data } = await api.post('/api/chatbot', { message })
  return data
}
