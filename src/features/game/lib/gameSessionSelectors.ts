import type { SessionState } from './gameSessionReducer'

export function getHasGuessedToday(state: SessionState): boolean {
  return state.status === 'submitting' || state.status === 'revealed'
}

export function getIsSubmittingGuess(state: SessionState): boolean {
  return state.status === 'submitting'
}

export function getPointForPanel(state: SessionState) {
  return state.confirmedPoint ?? state.selectedPoint
}

export function getIsGuessConfirmed(state: SessionState): boolean {
  return state.status === 'submitting' || state.status === 'revealed'
}
