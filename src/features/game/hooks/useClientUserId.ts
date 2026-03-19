import { useEffect, useState } from 'react'
import { getOrCreateClientUserId } from '../lib/localStorage'

export function useClientUserId() {
  const [clientUserId, setClientUserId] = useState('')

  useEffect(() => {
    setClientUserId(getOrCreateClientUserId())
  }, [])

  return clientUserId
}
