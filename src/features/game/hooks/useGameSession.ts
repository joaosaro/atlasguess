import { useEffect, useMemo, useState } from 'react'
import { computeLocalDayKey } from '../lib/dayKey'
import {
  getDailyChallengeServerFn,
  submitGuessServerFn,
} from '../server/functions'
import type { GuessFeedback, MapPoint, ViewMode } from '../types'

interface UseGameSessionOptions {
  clientUserId: string
  viewMode: ViewMode
}

export function useGameSession({
  clientUserId,
  viewMode,
}: UseGameSessionOptions) {
  const [feedback, setFeedback] = useState<GuessFeedback | null>(null)
  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(null)
  const [confirmedPoint, setConfirmedPoint] = useState<MapPoint | null>(null)
  const [isGuessConfirmed, setIsGuessConfirmed] = useState(false)
  const [isSubmittingGuess, setIsSubmittingGuess] = useState(false)
  const [isChallengeLoading, setIsChallengeLoading] = useState(true)
  const [targetCountry, setTargetCountry] = useState('')
  const [targetCountryIso2, setTargetCountryIso2] = useState('')

  const dayKey = useMemo(() => computeLocalDayKey(), [])
  const hasGuessedToday = isGuessConfirmed
  const pointForPanel = confirmedPoint ?? selectedPoint

  function handleResetGuess() {
    if (isGuessConfirmed) {
      return
    }

    setSelectedPoint(null)
    setConfirmedPoint(null)
    setFeedback(null)
  }

  function handleConfirmGuess() {
    if (!selectedPoint || isGuessConfirmed || !clientUserId) {
      return
    }

    void (async () => {
      setIsSubmittingGuess(true)

      try {
        const result = await submitGuessServerFn({
          data: {
            dayKey,
            clientUserId,
            lat: selectedPoint.lat,
            lng: selectedPoint.lng,
            viewMode,
          },
        })

        setFeedback(result)
        setConfirmedPoint(selectedPoint)
        setIsGuessConfirmed(true)
      } finally {
        setIsSubmittingGuess(false)
      }
    })()
  }

  useEffect(() => {
    void (async () => {
      try {
        setIsChallengeLoading(true)
        const challenge = await getDailyChallengeServerFn({ data: { dayKey } })

        setTargetCountry(challenge.targetCountryName)
        setTargetCountryIso2(challenge.targetCountryIso2)
      } catch {
        setTargetCountry('Unavailable')
        setTargetCountryIso2('')
      } finally {
        setIsChallengeLoading(false)
      }
    })()
  }, [dayKey])

  return {
    dayKey,
    feedback,
    selectedPoint,
    confirmedPoint,
    pointForPanel,
    hasGuessedToday,
    isGuessConfirmed,
    isSubmittingGuess,
    isChallengeLoading,
    targetCountry,
    targetCountryIso2,
    setSelectedPoint,
    handleConfirmGuess,
    handleResetGuess,
  }
}
