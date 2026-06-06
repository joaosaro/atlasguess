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
  clearLegacyStorageKeys,
  getStoredDailySession,
  setStoredDailySession,
} from '../lib/localDailySession'
import { getUserSafeSubmitErrorMessage } from '../lib/submitErrors'
import {
  getDailySessionServerFn,
  skipCapitalGuessServerFn,
  skipCapitalPlacementServerFn,
  skipFlagServerFn,
  submitCapitalGuessServerFn,
  submitCapitalPlacementServerFn,
  submitFlagServerFn,
  submitGuessServerFn,
} from '../server/functions'
import type { MapPoint, ViewMode } from '../types'
import { useCurrentDayKey } from './useCurrentDayKey'

interface UseDailySessionOptions {
  viewMode: ViewMode
  persist?: boolean
  overrideIso2?: string | null
  resetNonce?: number
}

type DailySessionAction = Parameters<typeof dailySessionReducer>[1]

const STORAGE_ERROR_MESSAGE =
  'Progress could not be saved in this browser. Reload recovery is unavailable.'

export function useDailySession({
  viewMode,
  persist = true,
  overrideIso2,
  resetNonce = 0,
}: UseDailySessionOptions) {
  const dayKey = useCurrentDayKey()
  const [sessionState, baseDispatch] = useReducer(
    dailySessionReducer,
    dayKey,
    createInitialDailySessionState,
  )
  const sessionStateRef = useRef(sessionState)
  const [isSessionLoading, setIsSessionLoading] = useState(true)
  const [challengeErrorMessage, setChallengeErrorMessage] = useState<
    string | null
  >(null)
  const isCancelledRef = useRef(false)

  useEffect(() => {
    sessionStateRef.current = sessionState
  }, [sessionState])

  function dispatch(action: DailySessionAction, shouldPersist = true) {
    const nextState = dailySessionReducer(sessionStateRef.current, action)
    sessionStateRef.current = nextState
    baseDispatch(action)

    if (
      persist &&
      shouldPersist &&
      nextState.phase !== 'booting' &&
      !setStoredDailySession(nextState)
    ) {
      const errorAction: DailySessionAction = {
        type: 'SET_ERROR',
        message: STORAGE_ERROR_MESSAGE,
      }
      sessionStateRef.current = dailySessionReducer(nextState, errorAction)
      baseDispatch(errorAction)
    }

    return nextState
  }

  useEffect(() => {
    isCancelledRef.current = false
    const isCancelled = () => isCancelledRef.current

    clearLegacyStorageKeys()
    const resetState = createInitialDailySessionState(dayKey)
    sessionStateRef.current = resetState
    baseDispatch({ type: 'DAYKEY_CHANGED', dayKey })

    void (async () => {
      try {
        setIsSessionLoading(true)
        setChallengeErrorMessage(null)

        const payload = await getDailySessionServerFn({
          data: {
            dayKey,
            overrideIso2,
          },
        })

        if (isCancelled()) {
          return
        }

        const storedSession = persist
          ? getStoredDailySession(dayKey, payload.challenge.targetCountryIso2)
          : null
        const bootstrapped = dispatch({
          type: 'BOOTSTRAP_SESSION',
          payload,
          storedSession,
        })

        if (
          bootstrapped.mainRound.status === 'submitting' &&
          bootstrapped.mainRound.confirmedPoint
        ) {
          const point = bootstrapped.mainRound.confirmedPoint

          try {
            const recoveredFeedback = await submitGuessServerFn({
              data: {
                dayKey,
                lat: point.lat,
                lng: point.lng,
                viewMode,
                overrideIso2,
              },
            })

            if (!isCancelled()) {
              dispatch({
                type: 'MAIN_SUBMIT_SUCCEEDED',
                point,
                feedback: recoveredFeedback,
              })
            }
          } catch (error) {
            if (!isCancelled()) {
              dispatch({
                type: 'MAIN_SUBMIT_FAILED',
                point,
                message: getUserSafeSubmitErrorMessage(error),
              })
            }
          }
        }
      } catch {
        if (!isCancelled()) {
          setChallengeErrorMessage(
            'The daily session could not be loaded. Reload and try again in a moment.',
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
  }, [dayKey, overrideIso2, persist, resetNonce, viewMode])

  function setMainSelectedPoint(point: MapPoint) {
    dispatch({ type: 'MAIN_POINT_SELECTED', point })
  }

  function handleResetGuess() {
    dispatch({ type: 'MAIN_POINT_RESET' })
  }

  function handleConfirmGuess() {
    const currentState = sessionStateRef.current

    if (currentState.mainRound.status !== 'ready') {
      return
    }

    const point = currentState.mainRound.selectedPoint

    if (!point) {
      return
    }

    void (async () => {
      dispatch({ type: 'MAIN_CONFIRM_STARTED', point })

      try {
        const feedback = await submitGuessServerFn({
          data: {
            dayKey,
            lat: point.lat,
            lng: point.lng,
            viewMode,
            overrideIso2,
          },
        })

        dispatch({ type: 'MAIN_SUBMIT_SUCCEEDED', point, feedback })
      } catch (error) {
        dispatch({
          type: 'MAIN_SUBMIT_FAILED',
          point,
          message: getUserSafeSubmitErrorMessage(error),
        })
      }
    })()
  }

  function setCapitalGuessDraft(answer: string) {
    dispatch({ type: 'CAPITAL_GUESS_DRAFT_SELECTED', answer })
  }

  function submitCapitalGuess() {
    const answerText =
      sessionStateRef.current.bonusRounds.capitalGuess.draftAnswer

    if (!answerText) {
      return
    }

    void (async () => {
      dispatch({ type: 'CAPITAL_GUESS_SUBMIT_STARTED' })

      try {
        const result = await submitCapitalGuessServerFn({
          data: {
            dayKey,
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
    const point = sessionStateRef.current.bonusRounds.capitalPlace.draftPoint

    if (!point) {
      return
    }

    void (async () => {
      dispatch({ type: 'CAPITAL_PLACEMENT_SUBMIT_STARTED' })

      try {
        const result = await submitCapitalPlacementServerFn({
          data: {
            dayKey,
            lat: point.lat,
            lng: point.lng,
            overrideIso2,
          },
        })

        dispatch({
          type: 'CAPITAL_PLACEMENT_RESOLVE_SUCCEEDED',
          payload: result,
        })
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
            overrideIso2,
          },
        })

        dispatch({
          type: 'CAPITAL_PLACEMENT_RESOLVE_SUCCEEDED',
          payload: result,
        })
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
    const answerIso2 = sessionStateRef.current.bonusRounds.flag.draftAnswerIso2

    if (!answerIso2) {
      return
    }

    void (async () => {
      dispatch({ type: 'FLAG_SUBMIT_STARTED' })

      try {
        const result = await submitFlagServerFn({
          data: {
            dayKey,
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
