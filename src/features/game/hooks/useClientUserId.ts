import { useEffect, useState } from 'react'
import { getOrCreateClientUserId } from '../lib/localStorage'

export function useClientUserId({
  persist = true,
}: {
  persist?: boolean
} = {}) {
  const [clientUserId, setClientUserId] = useState('')

  useEffect(() => {
    if (persist) {
      setClientUserId(getOrCreateClientUserId())
      return
    }

    setClientUserId(window.crypto.randomUUID())
  }, [persist])

  return clientUserId
}
