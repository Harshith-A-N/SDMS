import { useEffect, useState } from 'react'
import api from './api/client'

export const errorText = (e) =>
  e.response ? e.response.data?.message || `Request failed (${e.response.status})` : 'Cannot reach the server'

export const nice = (s) => (s || '').replaceAll('_', ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase())
export const money = (n) => `₹${Number(n).toLocaleString('en-IN')}`

export function useLoad(url) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    api.get(url)
      .then((res) => { setData(res.data); setError('') })
      .catch((e) => setError(errorText(e)))
  }, [url, version])

  return { data, error, reload: () => setVersion((v) => v + 1) }
}