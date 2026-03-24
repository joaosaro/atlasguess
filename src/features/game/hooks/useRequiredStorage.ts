import { useEffect, useState } from 'react'
import { isRequiredStorageAvailable } from '../lib/localStorage'

export function useRequiredStorage({
  persist = true,
}: {
  persist?: boolean
} = {}) {
  const [isStorageAvailable, setIsStorageAvailable] = useState(() =>
    persist ? isRequiredStorageAvailable() : true,
  )

  useEffect(() => {
    setIsStorageAvailable(persist ? isRequiredStorageAvailable() : true)
  }, [persist])

  return {
    isStorageAvailable,
    requiresStorage: persist,
  }
}
