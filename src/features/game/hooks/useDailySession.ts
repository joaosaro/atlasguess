import { useEffect, useReducer, useRef, useState } from 'react'
import {
  createInitialDailySessionState,
  dailySessionReducer,
} from '../lib/dailySessionReducer'
import {
  getHasGuessedToday,
  getIsGuessConfirmed,
  getIsSubmittingGuess,
  getMainPointForPanel,
} from '../lib/dailySessionSelectors'
import {
  clearStoredBonusDrafts,
  clearStoredDailyGuess,
  getStoredBonusDrafts,
  getStoredDailyGuess,
  setStoredBonusDrafts,
  setStoredDailyGuess,
} from '../lib/localStorage'
import { getUserSafeSubmitErrorMessage } from '../lib/submitErrors'
import {
  getDailySessionServerFn,
  skipFlagServerFn,
  skipCapitalGuessServerFn,
  skipCapitalPlacementServerFn,
  submitFlagServerFn,
  submitCapitalGuessServerFn,
  submitCapitalPlacementServerFn,
  submitGuessServerFn,
} from '../server/functions'
import type { MapPoint, ViewMode } from '../types'
import { useCurrentDayKey } from './useCurrentDayKey'

interface UseDailySessionOptions {
  clientUserId: string
  viewMode: ViewMode
  persist?: boolean
  overrideIso2?: string | null
  resetNonce?: number
}

export function useDailySession({
  clientUserId,
  viewMode,
  persist = true,
  overrideIso2,
  resetNonce = 0,
}: UseDailySessionOptions) {
  const dayKey = useCurrentDayKey()
  const [sessionState, dispatch] = useReducer(
    dailySessionReducer,
    dayKey,
    createInitialDailySessionState,
  )
  const [isSessionLoading, setIsSessionLoading] = useState(true)
  const [challengeErrorMessage, setChallengeErrorMessage] = useState<
    string | null
  >(null)
  const isCancelledRef = useRef(false)

  async function refreshSessionFromServer() {
    const payload = await getDailySessionServerFn({
      data: {
        clientUserId,
        dayKey,
        overrideIso2,
      },
    })

    dispatch({
      type: 'BOOTSTRAP_SESSION',
      payload,
    })
  }

  useEffect(() => {
    dispatch({ type: 'DAYKEY_CHANGED', dayKey })
  }, [dayKey, overrideIso2, resetNonce])

  useEffect(() => {
    if (!clientUserId) {
      return
    }

    isCancelledRef.current = false
    const isCancelled = () => isCancelledRef.current

    void (async () => {
      const storedGuess = persist
        ? getStoredDailyGuess(dayKey, clientUserId)
        : null
      const storedBonusDrafts = persist
        ? getStoredBonusDrafts(dayKey, clientUserId)
        : null

      try {
        setIsSessionLoading(true)
        setChallengeErrorMessage(null)

        const payload = await getDailySessionServerFn({
          data: {
            clientUserId,
            dayKey,
            overrideIso2,
          },
        })

        if (isCancelled()) {
          return
        }

        const storedResolvedMainRound =
          storedGuess?.status === 'resolved'
            ? {
                confirmedPoint: storedGuess.confirmedPoint,
                feedback: storedGuess.feedback,
              }
            : null

        dispatch({
          type: 'BOOTSTRAP_SESSION',
          payload,
          drafts: storedBonusDrafts
            ? {
                capitalGuessDraft: storedBonusDrafts.capitalGuessDraft,
                capitalPlacementDraft: storedBonusDrafts.capitalPlacementDraft,
                flagDraft: storedBonusDrafts.flagDraft,
              }
            : null,
          storedResolvedMainRound:
            payload.mainRound.hasGuessed || !storedResolvedMainRound
              ? null
              : storedResolvedMainRound,
        })

        if (storedGuess?.status === 'pending') {
          dispatch({
            type: 'MAIN_CONFIRM_STARTED',
            point: storedGuess.confirmedPoint,
          })

          const recoveredFeedback = await submitGuessServerFn({
            data: {
              dayKey,
              clientUserId,
              lat: storedGuess.confirmedPoint.lat,
              lng: storedGuess.confirmedPoint.lng,
              viewMode,
              overrideIso2,
            },
          })

          dispatch({
            type: 'MAIN_SUBMIT_SUCCEEDED',
            point: storedGuess.confirmedPoint,
            feedback: recoveredFeedback,
          })

          const refreshedPayload = await getDailySessionServerFn({
            data: {
              clientUserId,
              dayKey,
              overrideIso2,
            },
          })

          if (!isCancelled()) {
            dispatch({
              type: 'BOOTSTRAP_SESSION',
              payload: refreshedPayload,
            })
          }

          if (persist) {
            setStoredDailyGuess({
              status: 'resolved',
              clientUserId,
              dayKey,
              confirmedPoint: storedGuess.confirmedPoint,
              feedback: recoveredFeedback,
            })
          }
        } else if (
          persist &&
          payload.mainRound.hasGuessed &&
          payload.mainRound.confirmedPoint &&
          payload.mainRound.feedback
        ) {
          setStoredDailyGuess({
            status: 'resolved',
            clientUserId,
            dayKey,
            confirmedPoint: payload.mainRound.confirmedPoint,
            feedback: payload.mainRound.feedback,
          })
        }
      } catch {
        if (!isCancelled()) {
          setChallengeErrorMessage(
            'The daily session could not be restored. Reload and try again in a moment.',
          )
        }
      } finally {
        if (!isCancelled()) {
          setIsSessionLoading(false)
        }
      }
    })()

    return () => {
      isCancelledRef.current = true
    }
  }, [clientUserId, dayKey, overrideIso2, persist, resetNonce, viewMode])

  useEffect(() => {
    if (!persist || !clientUserId) {
      return
    }

    const capitalGuessDraft =
      sessionState.bonusRounds.capitalGuess.status === 'draft'
        ? sessionState.bonusRounds.capitalGuess.draftAnswer
        : null
    const capitalPlacementDraft =
      sessionState.bonusRounds.capitalPlace.status === 'draft'
        ? sessionState.bonusRounds.capitalPlace.draftPoint
        : null
    const flagDraft =
      sessionState.bonusRounds.flag.status === 'draft'
        ? sessionState.bonusRounds.flag.draftAnswerIso2
        : null

    if (!capitalGuessDraft && !capitalPlacementDraft && !flagDraft) {
      clearStoredBonusDrafts()
      return
    }

    setStoredBonusDrafts({
      clientUserId,
      dayKey,
      capitalGuessDraft: capitalGuessDraft ?? null,
      capitalPlacementDraft: capitalPlacementDraft ?? null,
      flagDraft: flagDraft ?? null,
    })
  }, [clientUserId, dayKey, persist, sessionState.bonusRounds])

  function setMainSelectedPoint(point: MapPoint) {
    dispatch({ type: 'MAIN_POINT_SELECTED', point })
  }

  function handleResetGuess() {
    dispatch({ type: 'MAIN_POINT_RESET' })
  }

  function handleConfirmGuess() {
    if (sessionState.mainRound.status !== 'ready') {
      return
    }

    const point = sessionState.mainRound.selectedPoint

    if (!point || !clientUserId) {
      return
    }

    void (async () => {
      dispatch({ type: 'MAIN_CONFIRM_STARTED', point })

      if (persist) {
        setStoredDailyGuess({
          status: 'pending',
          clientUserId,
          dayKey,
          confirmedPoint: point,
        })
      }

      try {
        const feedback = await submitGuessServerFn({
          data: {
            dayKey,
            clientUserId,
            lat: point.lat,
            lng: point.lng,
            viewMode,
            overrideIso2,
          },
        })

        dispatch({ type: 'MAIN_SUBMIT_SUCCEEDED', point, feedback })

        await refreshSessionFromServer()

        if (persist) {
          setStoredDailyGuess({
            status: 'resolved',
            clientUserId,
            dayKey,
            confirmedPoint: point,
            feedback,
          })
        }
      } catch (error) {
        dispatch({
          type: 'MAIN_SUBMIT_FAILED',
          point,
          message: getUserSafeSubmitErrorMessage(error),
        })
        if (persist) {
          clearStoredDailyGuess()
        }
      }
    })()
  }

  function setCapitalGuessDraft(answer: string) {
    dispatch({ type: 'CAPITAL_GUESS_DRAFT_SELECTED', answer })
  }

  function submitCapitalGuess() {
    const answerText = sessionState.bonusRounds.capitalGuess.draftAnswer

    if (!answerText) {
      return
    }

    void (async () => {
      dispatch({ type: 'CAPITAL_GUESS_SUBMIT_STARTED' })

      try {
        const result = await submitCapitalGuessServerFn({
          data: {
            dayKey,
            clientUserId,
            answerText,
            overrideIso2,
          },
        })

        dispatch({ type: 'CAPITAL_GUESS_RESOLVE_SUCCEEDED', payload: result })
      } catch (error) {
        dispatch({
          type: 'CAPITAL_GUESS_SUBMIT_FAILED',
          message: getUserSafeSubmitErrorMessage(error),
        })
      }
    })()
  }

  function skipCapitalGuess() {
    void (async () => {
      dispatch({ type: 'CAPITAL_GUESS_SUBMIT_STARTED' })

      try {
        const result = await skipCapitalGuessServerFn({
          data: {
            dayKey,
            clientUserId,
            overrideIso2,
          },
        })

        dispatch({ type: 'CAPITAL_GUESS_RESOLVE_SUCCEEDED', payload: result })
      } catch (error) {
        dispatch({
          type: 'CAPITAL_GUESS_SUBMIT_FAILED',
          message: getUserSafeSubmitErrorMessage(error),
        })
      }
    })()
  }

  function setCapitalPlacementDraft(point: MapPoint) {
    dispatch({ type: 'CAPITAL_PLACEMENT_DRAFT_SELECTED', point })
  }

  function resetCapitalPlacementDraft() {
    dispatch({ type: 'CAPITAL_PLACEMENT_DRAFT_RESET' })
  }

  function submitCapitalPlacement() {
    const point = sessionState.bonusRounds.capitalPlace.draftPoint

    if (!point) {
      return
    }

    void (async () => {
      dispatch({ type: 'CAPITAL_PLACEMENT_SUBMIT_STARTED' })

      try {
        const result = await submitCapitalPlacementServerFn({
          data: {
            dayKey,
            clientUserId,
            lat: point.lat,
            lng: point.lng,
            overrideIso2,
          },
        })

        dispatch({ type: 'CAPITAL_PLACEMENT_RESOLVE_SUCCEEDED', payload: result })
        await refreshSessionFromServer()
      } catch (error) {
        dispatch({
          type: 'CAPITAL_PLACEMENT_SUBMIT_FAILED',
          message: getUserSafeSubmitErrorMessage(error),
        })
      }
    })()
  }

  function skipCapitalPlacement() {
    void (async () => {
      dispatch({ type: 'CAPITAL_PLACEMENT_SUBMIT_STARTED' })

      try {
        const result = await skipCapitalPlacementServerFn({
          data: {
            dayKey,
            clientUserId,
            overrideIso2,
          },
        })

        dispatch({ type: 'CAPITAL_PLACEMENT_RESOLVE_SUCCEEDED', payload: result })
        await refreshSessionFromServer()
      } catch (error) {
        dispatch({
          type: 'CAPITAL_PLACEMENT_SUBMIT_FAILED',
          message: getUserSafeSubmitErrorMessage(error),
        })
      }
    })()
  }

  function setFlagDraft(answerIso2: string) {
    dispatch({ type: 'FLAG_DRAFT_SELECTED', answerIso2 })
  }

  function submitFlagAnswer() {
    const answerIso2 = sessionState.bonusRounds.flag.draftAnswerIso2

    if (!answerIso2) {
      return
    }

    void (async () => {
      dispatch({ type: 'FLAG_SUBMIT_STARTED' })

      try {
        const result = await submitFlagServerFn({
          data: {
            dayKey,
            clientUserId,
            answerIso2,
            overrideIso2,
          },
        })

        dispatch({ type: 'FLAG_RESOLVE_SUCCEEDED', payload: result })
      } catch (error) {
        dispatch({
          type: 'FLAG_SUBMIT_FAILED',
          message: getUserSafeSubmitErrorMessage(error),
        })
      }
    })()
  }

  function skipFlag() {
    void (async () => {
      dispatch({ type: 'FLAG_SUBMIT_STARTED' })

      try {
        const result = await skipFlagServerFn({
          data: {
            dayKey,
            clientUserId,
            overrideIso2,
          },
        })

        dispatch({ type: 'FLAG_RESOLVE_SUCCEEDED', payload: result })
      } catch (error) {
        dispatch({
          type: 'FLAG_SUBMIT_FAILED',
          message: getUserSafeSubmitErrorMessage(error),
        })
      }
    })()
  }

  return {
    dayKey,
    session: sessionState,
    targetCountry: sessionState.challenge.targetCountryName,
    targetCountryIso2: sessionState.challenge.targetCountryIso2,
    mainSelectedPoint: sessionState.mainRound.selectedPoint,
    pointForPanel: getMainPointForPanel(sessionState),
    feedback: sessionState.mainRound.feedback,
    hasGuessedToday: getHasGuessedToday(sessionState),
    isGuessConfirmed: getIsGuessConfirmed(sessionState),
    isSubmittingGuess: getIsSubmittingGuess(sessionState),
    isSessionLoading,
    challengeErrorMessage,
    errorMessage: sessionState.ui.errorMessage,
    setMainSelectedPoint,
    handleConfirmGuess,
    handleResetGuess,
    setCapitalGuessDraft,
    submitCapitalGuess,
    skipCapitalGuess,
    setCapitalPlacementDraft,
    resetCapitalPlacementDraft,
    submitCapitalPlacement,
    skipCapitalPlacement,
    setFlagDraft,
    submitFlagAnswer,
    skipFlag,
  }
}
