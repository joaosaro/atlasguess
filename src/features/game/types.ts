export type ViewMode = 'globe' | 'map'
export type SurfaceMode = ViewMode
export type Tone = 'neutral' | 'success' | 'danger'
export type BonusRoundStatus =
  | 'locked'
  | 'available'
  | 'draft'
  | 'submitting'
  | 'answered'
  | 'skipped'
export type SessionPhase =
  | 'booting'
  | 'ready-main'
  | 'submitting-main'
  | 'revealed-bonus-available'
  | 'revealed-bonus-complete'
export type DailyStep =
  | 'daily-round'
  | 'capital-guess'
  | 'capital-place'
  | 'flag'

export type RingCoordinates = ReadonlyArray<readonly [number, number]>
export type PolygonCoordinates = ReadonlyArray<RingCoordinates>
export type MultiPolygonCoordinates = ReadonlyArray<PolygonCoordinates>

export interface CountryGeometry {
  type: 'Polygon' | 'MultiPolygon'
  coordinates: PolygonCoordinates | MultiPolygonCoordinates
}

export interface CountryOption {
  iso2: string
  name: string
}

export interface GeoPoint {
  lat: number
  lng: number
}

export interface GuessFeedback {
  inside: boolean
  distanceKm: number
  direction: string
  targetPoint: GeoPoint
  targetGeometry: CountryGeometry
}

export type MapPoint = GeoPoint

export interface CapitalGuessResult {
  answer: string | null
  isCorrect: boolean | null
  correctAnswer: string | null
}

export type BonusRoundTerminalStatus = 'answered' | 'skipped'

export interface CapitalGuessMutationResult {
  status: BonusRoundTerminalStatus
  result: CapitalGuessResult
}

export interface CapitalPlacementResult {
  guessPoint: MapPoint | null
  actualPoint: MapPoint | null
  distanceKm: number | null
  accuracyPercent?: number | null
}

export interface CapitalPlacementMutationResult {
  status: BonusRoundTerminalStatus
  result: CapitalPlacementResult
}

export interface FlagResult {
  answerIso2: string | null
  correctAnswerIso2: string | null
  isCorrect: boolean | null
}

export interface FlagMutationResult {
  status: BonusRoundTerminalStatus
  result: FlagResult
}

export interface DailySessionPayload {
  dayKey: string
  challenge: {
    targetCountryIso2: string
    targetCountryName: string
  }
  mainRound: {
    hasGuessed: boolean
    confirmedPoint: MapPoint | null
    feedback: GuessFeedback | null
  }
  bonusRounds: {
    capitalGuess: {
      status: 'locked' | 'available' | 'answered' | 'skipped'
      options: string[] | null
      result: CapitalGuessResult | null
    }
    capitalPlace: {
      status: 'locked' | 'available' | 'answered' | 'skipped'
      result: CapitalPlacementResult | null
    }
    flag: {
      status: 'locked' | 'available' | 'answered' | 'skipped'
      options: string[] | null
      result: FlagResult | null
    }
  }
}

export interface MainRoundState {
  status: 'ready' | 'submitting' | 'revealed'
  selectedPoint: MapPoint | null
  confirmedPoint: MapPoint | null
  feedback: GuessFeedback | null
}

export interface CapitalGuessRoundState {
  status: BonusRoundStatus
  options: string[]
  draftAnswer: string | null
  answer: string | null
  isCorrect: boolean | null
  correctAnswer: string | null
}

export interface CapitalPlacementRoundState {
  status: BonusRoundStatus
  draftPoint: MapPoint | null
  guessPoint: MapPoint | null
  actualPoint: MapPoint | null
  distanceKm: number | null
  accuracyPercent?: number | null
}

export interface FlagRoundState {
  status: BonusRoundStatus
  options: string[]
  draftAnswerIso2: string | null
  answerIso2: string | null
  correctAnswerIso2: string | null
  isCorrect: boolean | null
}

export interface DailySessionState {
  dayKey: string
  phase: SessionPhase
  challenge: {
    targetCountryIso2: string
    targetCountryName: string
  }
  mainRound: MainRoundState
  bonusRounds: {
    capitalGuess: CapitalGuessRoundState
    capitalPlace: CapitalPlacementRoundState
    flag: FlagRoundState
  }
  ui: {
    activeStep: DailyStep
    errorMessage: string | null
  }
}

export interface StatusPillModel {
  label: string
  accent?: boolean
}

export interface ViewportActionModel {
  title: string
  body: string
}

export interface GuessSummaryModel {
  title: string
  body: string
  badge: string
  tone: Tone
  icon: string
  selectedPointLabel: string
  verdict: string
  distanceLabel: string
  directionLabel: string
  lockMessage: string
}
