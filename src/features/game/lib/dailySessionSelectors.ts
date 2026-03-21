import type { DailySessionState, MapPoint } from '../types'

export function getHasGuessedToday(state: DailySessionState): boolean {
  return state.mainRound.status === 'revealed'
}

export function getIsGuessConfirmed(state: DailySessionState): boolean {
  return state.mainRound.status === 'submitting' || state.mainRound.status === 'revealed'
}

export function getIsSubmittingGuess(state: DailySessionState): boolean {
  return state.mainRound.status === 'submitting'
}

export function getMainPointForPanel(state: DailySessionState): MapPoint | null {
  return state.mainRound.confirmedPoint ?? state.mainRound.selectedPoint
}
