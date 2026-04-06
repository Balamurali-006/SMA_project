import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

export const getPosts       = ()           => api.get('/posts')
export const getTrials      = ()           => api.get('/trials')
export const getDashboard   = ()           => api.get('/dashboard/stats')
export const processPost    = (payload)    => api.post('/process', payload)
export const matchPatient   = (userId)     => api.get(`/match/${userId}`)

export default api
