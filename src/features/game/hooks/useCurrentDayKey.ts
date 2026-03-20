import { useEffect, useState } from 'react'
import {
  computeLocalDayKey,
  getNextLocalDayKeyUpdateTime,
} from '../lib/dayKey'

export function useCurrentDayKey() {
  const [dayKey, setDayKey] = useState(() => computeLocalDayKey())

  useEffect(() => {
    setDayKey(computeLocalDayKey())

    const timeout = window.setTimeout(() => {
      setDayKey(computeLocalDayKey())
    }, Math.max(0, getNextLocalDayKeyUpdateTime().getTime() - Date.now()))

    return () => {
      window.clearTimeout(timeout)
    }
  }, [dayKey])

  return dayKey
}
