import type { GuessFeedback, MapPoint } from '../types'

export interface SessionChallengeState {
  isLoading: boolean
  targetCountry: string
  targetCountryIso2: string
}

export type SessionState =
  | {
      status: 'booting'
      dayKey: string
      selectedPoint: MapPoint | null
      confirmedPoint: MapPoint | null
      feedback: GuessFeedback | null
      errorMessage: null
    }
  | {
      status: 'ready'
      dayKey: string
      selectedPoint: MapPoint | null
      confirmedPoint: null
      feedback: null
      errorMessage: string | null
    }
  | {
      status: 'submitting'
      dayKey: string
      selectedPoint: MapPoint
      confirmedPoint: MapPoint
      feedback: null
      errorMessage: null
    }
  | {
      status: 'revealed'
      dayKey: string
      selectedPoint: MapPoint
      confirmedPoint: MapPoint
      feedback: GuessFeedback
      errorMessage: null
    }

type SessionAction =
  | { type: 'DAYKEY_CHANGED'; dayKey: string }
  | {
      type: 'BOOTSTRAP_FROM_STORAGE'
      storedGuess:
        | {
            status: 'pending'
            confirmedPoint: MapPoint
          }
        | {
            status: 'resolved'
            confirmedPoint: MapPoint
            feedback: GuessFeedback
          }
        | null
    }
  | {
      type: 'STATUS_LOADED'
      status:
        | {
            hasGuessed: false
            confirmedPoint: null
            feedback: null
          }
        | {
            hasGuessed: true
            confirmedPoint: MapPoint
            feedback: GuessFeedback
          }
    }
  | { type: 'POINT_SELECTED'; point: MapPoint }
  | { type: 'POINT_RESET' }
  | { type: 'CONFIRM_STARTED'; point: MapPoint }
  | { type: 'RECOVERY_STARTED'; point: MapPoint }
  | { type: 'SUBMIT_SUCCEEDED'; point: MapPoint; feedback: GuessFeedback }
  | { type: 'SUBMIT_FAILED'; point: MapPoint; message?: string | null }

export function createInitialSessionState(dayKey: string): SessionState {
  return {
    status: 'booting',
    dayKey,
    selectedPoint: null,
    confirmedPoint: null,
    feedback: null,
    errorMessage: null,
  }
}

export function gameSessionReducer(
  state: SessionState,
  action: SessionAction,
): SessionState {
  switch (action.type) {
    case 'DAYKEY_CHANGED':
      return createInitialSessionState(action.dayKey)
    case 'BOOTSTRAP_FROM_STORAGE':
      if (!action.storedGuess) {
        return state
      }

      if (action.storedGuess.status === 'resolved') {
        return {
          status: 'revealed',
          dayKey: state.dayKey,
          selectedPoint: action.storedGuess.confirmedPoint,
          confirmedPoint: action.storedGuess.confirmedPoint,
          feedback: action.storedGuess.feedback,
          errorMessage: null,
        }
      }

      return {
        status: 'submitting',
        dayKey: state.dayKey,
        selectedPoint: action.storedGuess.confirmedPoint,
        confirmedPoint: action.storedGuess.confirmedPoint,
        feedback: null,
        errorMessage: null,
      }
    case 'STATUS_LOADED':
      if (!action.status.hasGuessed) {
        if (state.status === 'booting') {
          return {
            status: 'ready',
            dayKey: state.dayKey,
            selectedPoint: null,
            confirmedPoint: null,
            feedback: null,
            errorMessage: null,
          }
        }

        return state
      }

      return {
        status: 'revealed',
        dayKey: state.dayKey,
        selectedPoint: action.status.confirmedPoint,
        confirmedPoint: action.status.confirmedPoint,
        feedback: action.status.feedback,
        errorMessage: null,
      }
    case 'POINT_SELECTED':
      if (state.status !== 'ready') {
        return state
      }

      return {
        status: 'ready',
        dayKey: state.dayKey,
        selectedPoint: action.point,
        confirmedPoint: null,
        feedback: null,
        errorMessage: null,
      }
    case 'POINT_RESET':
      if (state.status !== 'ready') {
        return state
      }

      return {
        status: 'ready',
        dayKey: state.dayKey,
        selectedPoint: null,
        confirmedPoint: null,
        feedback: null,
        errorMessage: null,
      }
    case 'CONFIRM_STARTED':
    case 'RECOVERY_STARTED':
      return {
        status: 'submitting',
        dayKey: state.dayKey,
        selectedPoint: action.point,
        confirmedPoint: action.point,
        feedback: null,
        errorMessage: null,
      }
    case 'SUBMIT_SUCCEEDED':
      return {
        status: 'revealed',
        dayKey: state.dayKey,
        selectedPoint: action.point,
        confirmedPoint: action.point,
        feedback: action.feedback,
        errorMessage: null,
      }
    case 'SUBMIT_FAILED':
      return {
        status: 'ready',
        dayKey: state.dayKey,
        selectedPoint: action.point,
        confirmedPoint: null,
        feedback: null,
        errorMessage: action.message ?? null,
      }
    default:
      return state
  }
}
