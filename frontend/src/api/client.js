import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8082' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sdms_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

function expired(token) {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(part)).exp * 1000 < Date.now()
  } catch {
    return true
  }
}

api.interceptors.response.use(null, (error) => {
  const token = localStorage.getItem('sdms_token')
  if ([401, 403].includes(error.response?.status) && token && expired(token)) {
    localStorage.clear()
    window.location.assign('/login')
  }
  return Promise.reject(error)
})

export default api