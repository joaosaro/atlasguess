import { useEffect, useReducer, useRef, useState } from 'react'
import {
  createInitialSessionState,
  gameSessionReducer,
} from '../lib/gameSessionReducer'
import {
  getHasGuessedToday,
  getIsGuessConfirmed,
  getIsSubmittingGuess,
  getPointForPanel,
} from '../lib/gameSessionSelectors'
import {
  clearStoredDailyGuess,
  getStoredDailyGuess,
  setStoredDailyGuess,
} from '../lib/localStorage'
import { getUserSafeSubmitErrorMessage } from '../lib/submitErrors'
import {
  getDailyChallengeServerFn,
  getEphemeralGuessStatusServerFn,
  getGuessStatusServerFn,
  submitEphemeralGuessServerFn,
  submitGuessServerFn,
} from '../server/functions'
import type { GuessStatus } from '../server/getGuessStatus'
import type { GuessFeedback, MapPoint, ViewMode } from '../types'
import { useCurrentDayKey } from './useCurrentDayKey'

interface UseGameSessionOptions {
  clientUserId: string
  viewMode: ViewMode
  persist?: boolean
  overrideIso2?: string | null
}

export function useGameSession({
  clientUserId,
  viewMode,
  persist = true,
  overrideIso2,
}: UseGameSessionOptions) {
  const [isChallengeLoading, setIsChallengeLoading] = useState(true)
  const [isGuessStatusLoading, setIsGuessStatusLoading] = useState(true)
  const [targetCountry, setTargetCountry] = useState('')
  const [targetCountryIso2, setTargetCountryIso2] = useState('')
  const [challengeErrorMessage, setChallengeErrorMessage] = useState<string | null>(null)
  const dayKey = useCurrentDayKey()
  const [sessionState, dispatch] = useReducer(
    gameSessionReducer,
    dayKey,
    createInitialSessionState,
  )
  const isGuessStatusCancelledRef = useRef(false)

  useEffect(() => {
    dispatch({ type: 'DAYKEY_CHANGED', dayKey })
  }, [dayKey, overrideIso2])

  useEffect(() => {
    if (!clientUserId) {
      return
    }

    isGuessStatusCancelledRef.current = false
    const isCancelled = () => isGuessStatusCancelledRef.current

    void (async () => {
      const storedGuess = persist
        ? getStoredDailyGuess(dayKey, clientUserId)
        : null

      dispatch({
        type: 'BOOTSTRAP_FROM_STORAGE',
        storedGuess: storedGuess
          ? storedGuess.status === 'pending'
            ? {
                status: 'pending',
                confirmedPoint: storedGuess.confirmedPoint,
              }
            : {
                status: 'resolved',
                confirmedPoint: storedGuess.confirmedPoint,
                feedback: storedGuess.feedback,
              }
          : null,
      })

      try {
        setIsGuessStatusLoading(true)

        const status: GuessStatus = await (persist
          ? getGuessStatusServerFn({
              data: {
                clientUserId,
                dayKey,
                overrideIso2,
              },
            })
          : getEphemeralGuessStatusServerFn())

        if (isCancelled()) {
          return
        }

        if (status.hasGuessed && status.confirmedPoint && status.feedback) {
          dispatch({
            type: 'STATUS_LOADED',
            status: {
              hasGuessed: true,
              confirmedPoint: status.confirmedPoint,
              feedback: status.feedback,
            },
          })
          if (persist) {
            setStoredDailyGuess({
              status: 'resolved',
              clientUserId,
              dayKey,
              confirmedPoint: status.confirmedPoint,
              feedback: status.feedback,
            })
          }
          return
        }

        if (storedGuess?.status === 'pending') {
          dispatch({
            type: 'RECOVERY_STARTED',
            point: storedGuess.confirmedPoint,
          })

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

          if (isCancelled()) {
            return
          }

          dispatch({
            type: 'SUBMIT_SUCCEEDED',
            point: storedGuess.confirmedPoint,
            feedback: recoveredFeedback,
          })
          setStoredDailyGuess({
            status: 'resolved',
            clientUserId,
            dayKey,
            confirmedPoint: storedGuess.confirmedPoint,
            feedback: recoveredFeedback,
          })
          return
        }

        dispatch({
          type: 'STATUS_LOADED',
          status: {
            hasGuessed: false,
            confirmedPoint: null,
            feedback: null,
          },
        })
      } finally {
        if (!isCancelled()) {
          setIsGuessStatusLoading(false)
        }
      }
    })()

    return () => {
      isGuessStatusCancelledRef.current = true
    }
  }, [clientUserId, dayKey, overrideIso2, persist, viewMode])

  function handleResetGuess() {
    dispatch({ type: 'POINT_RESET' })
  }

  function handleSelectPoint(point: MapPoint) {
    dispatch({ type: 'POINT_SELECTED', point })
  }

  function handleConfirmGuess() {
    if (sessionState.status !== 'ready') {
      return
    }

    const confirmedSelection = sessionState.selectedPoint

    if (!confirmedSelection || !clientUserId) {
      return
    }

    void (async () => {
      dispatch({ type: 'CONFIRM_STARTED', point: confirmedSelection })
      if (persist) {
        setStoredDailyGuess({
          status: 'pending',
          clientUserId,
          dayKey,
          confirmedPoint: confirmedSelection,
        })
      }

      try {
        const result = (await (persist
          ? submitGuessServerFn({
              data: {
                dayKey,
                clientUserId,
                lat: confirmedSelection.lat,
                lng: confirmedSelection.lng,
                viewMode,
                overrideIso2,
              },
            })
          : submitEphemeralGuessServerFn({
              data: {
                dayKey,
                clientUserId,
                lat: confirmedSelection.lat,
                lng: confirmedSelection.lng,
                viewMode,
                overrideIso2,
              },
            }))) as GuessFeedback

        dispatch({
          type: 'SUBMIT_SUCCEEDED',
          point: confirmedSelection,
          feedback: result,
        })
        if (persist) {
          setStoredDailyGuess({
            status: 'resolved',
            clientUserId,
            dayKey,
            confirmedPoint: confirmedSelection,
            feedback: result,
          })
        }
      } catch (error) {
        const submitErrorMessage = getUserSafeSubmitErrorMessage(error)

        try {
          const persistedStatus: GuessStatus = await (persist
            ? getGuessStatusServerFn({
                data: {
                  clientUserId,
                  dayKey,
                  overrideIso2,
                },
              })
            : getEphemeralGuessStatusServerFn())

          if (
            persistedStatus.hasGuessed &&
            persistedStatus.confirmedPoint &&
            persistedStatus.feedback
          ) {
            dispatch({
              type: 'STATUS_LOADED',
              status: {
                hasGuessed: true,
                confirmedPoint: persistedStatus.confirmedPoint,
                feedback: persistedStatus.feedback,
              },
            })
            if (persist) {
              setStoredDailyGuess({
                status: 'resolved',
                clientUserId,
                dayKey,
                confirmedPoint: persistedStatus.confirmedPoint,
                feedback: persistedStatus.feedback,
              })
            }
            return
          }
        } catch {
          // If reconciliation fails too, fall back to the local rollback path.
        }

        dispatch({
          type: 'SUBMIT_FAILED',
          point: confirmedSelection,
          message: submitErrorMessage,
        })
        if (persist) {
          clearStoredDailyGuess()
        }
      }
    })()
  }

  useEffect(() => {
    void (async () => {
      try {
        setIsChallengeLoading(true)
        setChallengeErrorMessage(null)
        const challenge = await getDailyChallengeServerFn({
          data: { dayKey, overrideIso2 },
        })

        setTargetCountry(challenge.targetCountryName)
        setTargetCountryIso2(challenge.targetCountryIso2)
      } catch {
        setTargetCountry('Unavailable')
        setTargetCountryIso2('')
        setChallengeErrorMessage(
          'The daily country could not be loaded. Reload and try again in a moment.',
        )
      } finally {
        setIsChallengeLoading(false)
      }
    })()
  }, [dayKey, overrideIso2])

  return {
    dayKey,
    feedback: sessionState.feedback,
    selectedPoint: sessionState.selectedPoint,
    confirmedPoint: sessionState.confirmedPoint,
    pointForPanel: getPointForPanel(sessionState),
    hasGuessedToday: getHasGuessedToday(sessionState),
    isGuessConfirmed: getIsGuessConfirmed(sessionState),
    isSubmittingGuess: getIsSubmittingGuess(sessionState),
    isChallengeLoading,
    isGuessStatusLoading,
    challengeErrorMessage,
    errorMessage: sessionState.errorMessage,
    targetCountry,
    targetCountryIso2,
    setSelectedPoint: handleSelectPoint,
    handleConfirmGuess,
    handleResetGuess,
  }
}
