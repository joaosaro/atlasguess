import { vi } from 'vitest'
import { getDailySession } from './getDailySession'

const mocks = vi.hoisted(() => ({
  getDailyChallenge: vi.fn(),
  getGuessStatus: vi.fn(),
  getPersistedBonusRoundResults: vi.fn(),
  getCapitalRecordByCountryIso2: vi.fn(),
  getCapitalGuessOptions: vi.fn(),
  getFlagOptions: vi.fn(),
}))

vi.mock('./getDailyChallenge', () => ({
  getDailyChallenge: (...args: unknown[]) => mocks.getDailyChallenge(...args),
}))

vi.mock('./getGuessStatus', () => ({
  getGuessStatus: (...args: unknown[]) => mocks.getGuessStatus(...args),
}))

vi.mock('./bonusRoundPersistence', () => ({
  getPersistedBonusRoundResults: (...args: unknown[]) =>
    mocks.getPersistedBonusRoundResults(...args),
}))

vi.mock('./capitalCatalog', () => ({
  getCapitalRecordByCountryIso2: (...args: unknown[]) =>
    mocks.getCapitalRecordByCountryIso2(...args),
}))

vi.mock('./capitalOptionsCatalog', () => ({
  getCapitalGuessOptions: (...args: unknown[]) =>
    mocks.getCapitalGuessOptions(...args),
}))

vi.mock('./flagOptionsCatalog', () => ({
  getFlagOptions: (...args: unknown[]) => mocks.getFlagOptions(...args),
}))

describe('getDailySession', () => {
  beforeEach(() => {
    mocks.getDailyChallenge.mockResolvedValue({
      dayKey: '2026-03-21',
      targetCountryIso2: 'PT',
      targetCountryName: 'Portugal',
    })
    mocks.getGuessStatus.mockResolvedValue({
      hasGuessed: false,
      confirmedPoint: null,
      feedback: null,
    })
    mocks.getPersistedBonusRoundResults.mockResolvedValue({})
    mocks.getCapitalRecordByCountryIso2.mockReturnValue({
      countryIso2: 'PT',
      countryName: 'Portugal',
      capitalName: 'Lisbon',
      capitalLat: 38.7223,
      capitalLng: -9.1393,
    })
    mocks.getCapitalGuessOptions.mockResolvedValue([
      'Lisbon',
      'Porto',
      'Braga',
      'Madrid',
      'Rome',
    ])
    mocks.getFlagOptions.mockResolvedValue([
      'PT',
      'ES',
      'IT',
      'FR',
      'AD',
      'MC',
      'SM',
      'VA',
    ])
  })

  it('keeps bonus rounds locked until the main round is revealed', async () => {
    const session = await getDailySession(
      '550e8400-e29b-41d4-a716-446655440000',
      '2026-03-21',
    )

    expect(session.bonusRounds.capitalGuess.status).toBe('locked')
    expect(session.bonusRounds.capitalPlace.status).toBe('locked')
    expect(session.bonusRounds.flag.status).toBe('locked')
    expect(mocks.getFlagOptions).not.toHaveBeenCalled()
  })

  it('unlocks capital placement after the capital guess is already terminal', async () => {
    mocks.getGuessStatus.mockResolvedValue({
      hasGuessed: true,
      confirmedPoint: { lat: 38.72, lng: -9.13 },
      feedback: {
        inside: true,
        distanceKm: 0,
        direction: 'On target',
        targetPoint: { lat: 38.72, lng: -9.13 },
        targetGeometry: {
          type: 'Polygon',
          coordinates: [[[0, 0]]],
        },
      },
    })
    mocks.getPersistedBonusRoundResults.mockResolvedValue({
      capital_guess: {
        dayKey: '2026-03-21',
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        roundType: 'capital_guess',
        status: 'answered',
        answerText: 'Lisbon',
        guessPoint: null,
        actualPoint: null,
        distanceKm: null,
        accuracyPercent: null,
        isCorrect: true,
      },
    })

    const session = await getDailySession(
      '550e8400-e29b-41d4-a716-446655440000',
      '2026-03-21',
    )

    expect(session.bonusRounds.capitalGuess.status).toBe('answered')
    expect(session.bonusRounds.capitalPlace.status).toBe('available')
    expect(session.bonusRounds.flag.status).toBe('locked')
    expect(session.bonusRounds.flag.options).toEqual([
      'PT',
      'ES',
      'IT',
      'FR',
      'AD',
      'MC',
      'SM',
      'VA',
    ])
  })

  it('unlocks flag after capital placement is terminal', async () => {
    mocks.getGuessStatus.mockResolvedValue({
      hasGuessed: true,
      confirmedPoint: { lat: 38.72, lng: -9.13 },
      feedback: {
        inside: true,
        distanceKm: 0,
        direction: 'On target',
        targetPoint: { lat: 38.72, lng: -9.13 },
        targetGeometry: {
          type: 'Polygon',
          coordinates: [[[0, 0]]],
        },
      },
    })
    mocks.getPersistedBonusRoundResults.mockResolvedValue({
      capital_guess: {
        dayKey: '2026-03-21',
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        roundType: 'capital_guess',
        status: 'answered',
        answerText: 'Lisbon',
        guessPoint: null,
        actualPoint: null,
        distanceKm: null,
        accuracyPercent: null,
        isCorrect: true,
      },
      capital_place: {
        dayKey: '2026-03-21',
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        roundType: 'capital_place',
        status: 'skipped',
        answerText: null,
        guessPoint: null,
        actualPoint: { lat: 38.7223, lng: -9.1393 },
        distanceKm: null,
        accuracyPercent: null,
        isCorrect: null,
      },
    })

    const session = await getDailySession(
      '550e8400-e29b-41d4-a716-446655440000',
      '2026-03-21',
    )

    expect(session.bonusRounds.flag.status).toBe('available')
    expect(session.bonusRounds.flag.options).toEqual([
      'PT',
      'ES',
      'IT',
      'FR',
      'AD',
      'MC',
      'SM',
      'VA',
    ])
  })

  it('hydrates capital placement accuracy percent into the session payload', async () => {
    mocks.getGuessStatus.mockResolvedValue({
      hasGuessed: true,
      confirmedPoint: { lat: 38.72, lng: -9.13 },
      feedback: {
        inside: true,
        distanceKm: 0,
        direction: 'On target',
        targetPoint: { lat: 38.72, lng: -9.13 },
        targetGeometry: {
          type: 'Polygon',
          coordinates: [[[0, 0]]],
        },
      },
    })
    mocks.getPersistedBonusRoundResults.mockResolvedValue({
      capital_guess: {
        dayKey: '2026-03-21',
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        roundType: 'capital_guess',
        status: 'answered',
        answerText: 'Lisbon',
        guessPoint: null,
        actualPoint: null,
        distanceKm: null,
        accuracyPercent: null,
        isCorrect: true,
      },
      capital_place: {
        dayKey: '2026-03-21',
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        roundType: 'capital_place',
        status: 'answered',
        answerText: null,
        guessPoint: { lat: 38.7, lng: -9.1 },
        actualPoint: { lat: 38.7223, lng: -9.1393 },
        distanceKm: 4.2,
        accuracyPercent: 97,
        isCorrect: null,
      },
    })

    const session = await getDailySession(
      '550e8400-e29b-41d4-a716-446655440000',
      '2026-03-21',
    )

    expect(session.bonusRounds.capitalPlace.result).toEqual({
      guessPoint: { lat: 38.7, lng: -9.1 },
      actualPoint: { lat: 38.7223, lng: -9.1393 },
      distanceKm: 4.2,
      accuracyPercent: 97,
    })
  })

  it('keeps the daily session available when bonus persistence lookup fails', async () => {
    mocks.getGuessStatus.mockResolvedValue({
      hasGuessed: true,
      confirmedPoint: { lat: 38.72, lng: -9.13 },
      feedback: {
        inside: true,
        distanceKm: 0,
        direction: 'On target',
        targetPoint: { lat: 38.72, lng: -9.13 },
        targetGeometry: {
          type: 'Polygon',
          coordinates: [[[0, 0]]],
        },
      },
    })
    mocks.getPersistedBonusRoundResults.mockRejectedValue(
      new Error('missing column'),
    )

    const session = await getDailySession(
      '550e8400-e29b-41d4-a716-446655440000',
      '2026-03-21',
    )

    expect(session.challenge.targetCountryIso2).toBe('PT')
    expect(session.mainRound.hasGuessed).toBe(true)
    expect(session.bonusRounds.capitalGuess.status).toBe('available')
    expect(session.bonusRounds.capitalPlace.status).toBe('locked')
  })
})
