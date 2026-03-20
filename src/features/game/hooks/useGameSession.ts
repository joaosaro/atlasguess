import { useEffect, useMemo, useRef, useState } from 'react'
import { computeLocalDayKey } from '../lib/dayKey'
import {
  clearStoredDailyGuess,
  getStoredDailyGuess,
  setStoredDailyGuess,
} from '../lib/localStorage'
import {
  getDailyChallengeServerFn,
  getGuessStatusServerFn,
  submitGuessServerFn,
} from '../server/functions'
import type { GuessFeedback, MapPoint, ViewMode } from '../types'
import type { GuessStatus } from '../server/getGuessStatus'

interface UseGameSessionOptions {
  clientUserId: string
  viewMode: ViewMode
  overrideIso2?: string | null
}

export function useGameSession({
  clientUserId,
  viewMode,
  overrideIso2,
}: UseGameSessionOptions) {
  const [feedback, setFeedback] = useState<GuessFeedback | null>(null)
  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(null)
  const [confirmedPoint, setConfirmedPoint] = useState<MapPoint | null>(null)
  const [isGuessConfirmed, setIsGuessConfirmed] = useState(false)
  const [isSubmittingGuess, setIsSubmittingGuess] = useState(false)
  const [isChallengeLoading, setIsChallengeLoading] = useState(true)
  const [isGuessStatusLoading, setIsGuessStatusLoading] = useState(true)
  const [targetCountry, setTargetCountry] = useState('')
  const [targetCountryIso2, setTargetCountryIso2] = useState('')
  const isGuessStatusCancelledRef = useRef(false)
  const hasLocalInteractionRef = useRef(false)
  const selectedPointRef = useRef<MapPoint | null>(null)
  const isGuessConfirmedRef = useRef(false)

  const dayKey = useMemo(() => computeLocalDayKey(), [])
  const hasGuessedToday = isGuessConfirmed
  const pointForPanel = confirmedPoint ?? selectedPoint

  useEffect(() => {
    selectedPointRef.current = selectedPoint
  }, [selectedPoint])

  useEffect(() => {
    isGuessConfirmedRef.current = isGuessConfirmed
  }, [isGuessConfirmed])

  useEffect(() => {
    setFeedback(null)
    setSelectedPoint(null)
    setConfirmedPoint(null)
    setIsGuessConfirmed(false)
    setIsSubmittingGuess(false)
    selectedPointRef.current = null
    isGuessConfirmedRef.current = false
    hasLocalInteractionRef.current = false
  }, [dayKey, overrideIso2])

  useEffect(() => {
    const storedGuess = getStoredDailyGuess(dayKey, clientUserId)

    if (!storedGuess) {
      return
    }

    setFeedback(storedGuess.feedback)
    setSelectedPoint(storedGuess.confirmedPoint)
    setConfirmedPoint(storedGuess.confirmedPoint)
    setIsGuessConfirmed(true)
    hasLocalInteractionRef.current = Boolean(storedGuess.feedback)
  }, [clientUserId, dayKey])

  useEffect(() => {
    if (!clientUserId) {
      return
    }

    isGuessStatusCancelledRef.current = false

    void (async () => {
      try {
        setIsGuessStatusLoading(true)

        const status: GuessStatus = await getGuessStatusServerFn({
          data: {
            clientUserId,
            dayKey,
            overrideIso2,
          },
        })

        const storedGuess = getStoredDailyGuess(dayKey, clientUserId)

        if (
          isGuessStatusCancelledRef.current ||
          (hasLocalInteractionRef.current && !storedGuess?.confirmedPoint) ||
          Boolean(storedGuess?.feedback) ||
          isGuessConfirmedRef.current
        ) {
          return
        }

        if (!status.hasGuessed || !status.confirmedPoint || !status.feedback) {
          if (storedGuess?.confirmedPoint) {
            setSelectedPoint(storedGuess.confirmedPoint)
            setConfirmedPoint(storedGuess.confirmedPoint)
            setIsGuessConfirmed(true)

            if (!storedGuess.feedback) {
              const recoveredFeedback = (await submitGuessServerFn({
                data: {
                  dayKey,
                  clientUserId,
                  lat: storedGuess.confirmedPoint.lat,
                  lng: storedGuess.confirmedPoint.lng,
                  viewMode,
                  overrideIso2,
                },
              })) as GuessFeedback

              setFeedback(recoveredFeedback)
              setStoredDailyGuess({
                clientUserId,
                dayKey,
                confirmedPoint: storedGuess.confirmedPoint,
                feedback: recoveredFeedback,
              })
            }

            return
          }

          clearStoredDailyGuess()
          setFeedback(null)
          setSelectedPoint(null)
          setConfirmedPoint(null)
          setIsGuessConfirmed(false)
          return
        }

        setFeedback(status.feedback)
        setSelectedPoint(status.confirmedPoint)
        setConfirmedPoint(status.confirmedPoint)
        setIsGuessConfirmed(true)
        hasLocalInteractionRef.current = true
        setStoredDailyGuess({
          clientUserId,
          dayKey,
          confirmedPoint: status.confirmedPoint,
          feedback: status.feedback,
        })
      } finally {
        setIsGuessStatusLoading(false)
      }
    })()

    return () => {
      isGuessStatusCancelledRef.current = true
    }
  }, [clientUserId, dayKey, overrideIso2])

  function handleResetGuess() {
    if (isGuessConfirmed) {
      return
    }

    hasLocalInteractionRef.current = false
    selectedPointRef.current = null
    setSelectedPoint(null)
    setConfirmedPoint(null)
    setFeedback(null)
  }

  function handleSelectPoint(point: MapPoint) {
    hasLocalInteractionRef.current = true
    selectedPointRef.current = point
    setSelectedPoint(point)
  }

  function handleConfirmGuess() {
    const confirmedSelection = selectedPointRef.current

    if (!confirmedSelection || isGuessConfirmed || !clientUserId) {
      return
    }

    void (async () => {
      setIsSubmittingGuess(true)
      setConfirmedPoint(confirmedSelection)
      setIsGuessConfirmed(true)
      setStoredDailyGuess({
        clientUserId,
        dayKey,
        confirmedPoint: confirmedSelection,
        feedback: null,
      })

      try {
        const result = (await submitGuessServerFn({
          data: {
            dayKey,
            clientUserId,
            lat: confirmedSelection.lat,
            lng: confirmedSelection.lng,
            viewMode,
            overrideIso2,
          },
        })) as GuessFeedback

        setFeedback(result)
        setConfirmedPoint(confirmedSelection)
        setIsGuessConfirmed(true)
        setStoredDailyGuess({
          clientUserId,
          dayKey,
          confirmedPoint: confirmedSelection,
          feedback: result,
        })
      } catch {
        setIsGuessConfirmed(false)
        setConfirmedPoint(null)
        clearStoredDailyGuess()
        setSelectedPoint(confirmedSelection)
      } finally {
        setIsSubmittingGuess(false)
      }
    })()
  }

  useEffect(() => {
    void (async () => {
      try {
        setIsChallengeLoading(true)
        const challenge = await getDailyChallengeServerFn({
          data: { dayKey, overrideIso2 },
        })

        setTargetCountry(challenge.targetCountryName)
        setTargetCountryIso2(challenge.targetCountryIso2)
      } catch {
        setTargetCountry('Unavailable')
        setTargetCountryIso2('')
      } finally {
        setIsChallengeLoading(false)
      }
    })()
  }, [dayKey, overrideIso2])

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
    isGuessStatusLoading,
    targetCountry,
    targetCountryIso2,
    setSelectedPoint: handleSelectPoint,
    handleConfirmGuess,
    handleResetGuess,
  }
}
