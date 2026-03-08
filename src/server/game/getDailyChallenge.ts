export interface DailyChallenge {
  dayKey: string
  targetCountryIsoA3: string
  targetCountryName: string
}

export async function getDailyChallenge(
  dayKey: string,
): Promise<DailyChallenge> {
  return {
    dayKey,
    targetCountryIsoA3: 'BRA',
    targetCountryName: 'Brazil',
  }
}
