import { useCallback, useEffect, useRef, useState } from 'react'
import { loadWorkspace } from '../../api/clientAPI.js'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'

export default function useBoards() {
  const [data, setData] = useState({ boards: [], categories: [] })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const latestRequest = useRef(0)

  const reload = useCallback(() => {
    const latest = ++latestRequest.current
    return loadWorkspace()
      .then(([failed, result, message]) => {
        if (latest !== latestRequest.current) return
        if (!failed) setData(result)
        setError(failed ? errorMessage(result, message) : null)
      })
      .catch(() => {
        if (latest === latestRequest.current) setError(SERVER_UNREACHABLE)
      })
      .finally(() => {
        if (latest === latestRequest.current) setLoading(false)
      })
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  return { ...data, error, loading, reload }
}
