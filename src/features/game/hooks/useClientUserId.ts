import { useEffect, useState } from 'react'
import { getOrCreateClientUserId } from '../lib/localStorage'

export function useClientUserId({
  persist = true,
  resetNonce = 0,
}: {
  persist?: boolean
  resetNonce?: number
} = {}) {
  const [clientUserId, setClientUserId] = useState('')

  useEffect(() => {
    if (persist) {
      setClientUserId(getOrCreateClientUserId())
      return
    }

    setClientUserId(window.crypto.randomUUID())
  }, [persist, resetNonce])

  return clientUserId
}
