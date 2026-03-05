export interface SubmitGuessInput {
  dayKey: string
  clientUserId: string
  lat: number
  lng: number
  viewMode: 'globe' | 'map'
}

export interface SubmitGuessResult {
  inside: boolean
  distanceKm: number
  direction: string
}

export async function submitGuess(
  _input: SubmitGuessInput,
): Promise<SubmitGuessResult> {
  return {
    inside: false,
    distanceKm: 0,
    direction: 'N',
  }
}
