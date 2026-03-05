export interface GuessStatus {
  hasGuessed: boolean
}

export async function getGuessStatus(
  _clientUserId: string,
  _dayKey: string,
): Promise<GuessStatus> {
  return { hasGuessed: false }
}
