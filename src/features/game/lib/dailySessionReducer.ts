import type {
  CapitalGuessResult,
  CapitalPlacementResult,
  DailySessionPayload,
  DailySessionState,
  GuessFeedback,
  MapPoint,
} from '../types'

interface StoredResolvedMainRound {
  confirmedPoint: MapPoint
  feedback: GuessFeedback
}

type DailySessionAction =
  | { type: 'DAYKEY_CHANGED'; dayKey: string }
  | {
      type: 'BOOTSTRAP_SESSION'
      payload: DailySessionPayload
      drafts?: {
        capitalGuessDraft: string | null
        capitalPlacementDraft: MapPoint | null
      } | null
      storedResolvedMainRound?: StoredResolvedMainRound | null
    }
  | { type: 'MAIN_POINT_SELECTED'; point: MapPoint }
  | { type: 'MAIN_POINT_RESET' }
  | { type: 'MAIN_CONFIRM_STARTED'; point: MapPoint }
  | { type: 'MAIN_SUBMIT_SUCCEEDED'; point: MapPoint; feedback: GuessFeedback }
  | { type: 'MAIN_SUBMIT_FAILED'; point: MapPoint; message?: string | null }
  | { type: 'CAPITAL_GUESS_DRAFT_SELECTED'; answer: string }
  | { type: 'CAPITAL_GUESS_SUBMIT_STARTED' }
  | { type: 'CAPITAL_GUESS_SUBMIT_SUCCEEDED'; result: CapitalGuessResult }
  | { type: 'CAPITAL_GUESS_SKIP_SUCCEEDED'; result: CapitalGuessResult }
  | { type: 'CAPITAL_PLACEMENT_DRAFT_SELECTED'; point: MapPoint }
  | { type: 'CAPITAL_PLACEMENT_DRAFT_RESET' }
  | { type: 'CAPITAL_PLACEMENT_SUBMIT_STARTED' }
  | { type: 'CAPITAL_PLACEMENT_SUBMIT_SUCCEEDED'; result: CapitalPlacementResult }
  | { type: 'CAPITAL_PLACEMENT_SKIP_SUCCEEDED'; result: CapitalPlacementResult }
  | { type: 'SET_ERROR'; message: string | null }

function createEmptyState(dayKey: string): DailySessionState {
  return {
    dayKey,
    phase: 'booting',
    challenge: {
      targetCountryIso2: '',
      targetCountryName: '',
    },
    mainRound: {
      status: 'ready',
      selectedPoint: null,
      confirmedPoint: null,
      feedback: null,
    },
    bonusRounds: {
      capitalGuess: {
        status: 'locked',
        options: [],
        draftAnswer: null,
        answer: null,
        isCorrect: null,
        correctAnswer: null,
      },
      capitalPlace: {
        status: 'locked',
        draftPoint: null,
        guessPoint: null,
        actualPoint: null,
        distanceKm: null,
        accuracyPercent: null,
      },
    },
    ui: {
      activeStep: 'daily-round',
      errorMessage: null,
    },
  }
}

export function createInitialDailySessionState(dayKey: string): DailySessionState {
  return createEmptyState(dayKey)
}

function normalizeState(state: DailySessionState): DailySessionState {
  const nextState: DailySessionState = {
    ...state,
    mainRound: { ...state.mainRound },
    bonusRounds: {
      capitalGuess: { ...state.bonusRounds.capitalGuess },
      capitalPlace: { ...state.bonusRounds.capitalPlace },
    },
    ui: { ...state.ui },
  }

  const mainRevealed = nextState.mainRound.status === 'revealed'
  const capitalGuess = nextState.bonusRounds.capitalGuess
  const capitalPlace = nextState.bonusRounds.capitalPlace

  if (!mainRevealed) {
    capitalGuess.status = 'locked'
    capitalPlace.status = 'locked'
    nextState.phase =
      nextState.phase === 'booting'
        ? 'booting'
        : nextState.mainRound.status === 'submitting'
          ? 'submitting-main'
          : 'ready-main'
    nextState.ui.activeStep = 'daily-round'
    return nextState
  }

  if (capitalGuess.status === 'locked') {
    capitalGuess.status = capitalGuess.options.length > 0 ? 'available' : 'locked'
  }

  if (
    capitalGuess.status !== 'answered' &&
    capitalGuess.status !== 'skipped' &&
    capitalPlace.status !== 'answered' &&
    capitalPlace.status !== 'skipped'
  ) {
    capitalPlace.status = 'locked'
  }

  if (
    capitalGuess.status === 'answered' ||
    capitalGuess.status === 'skipped'
  ) {
    if (capitalPlace.status === 'locked') {
      capitalPlace.status = 'available'
    }
  }

  if (
    capitalGuess.status === 'available' &&
    capitalGuess.draftAnswer !== null
  ) {
    capitalGuess.status = 'draft'
  }

  if (
    capitalPlace.status === 'available' &&
    capitalPlace.draftPoint !== null
  ) {
    capitalPlace.status = 'draft'
  }

  const allBonusesTerminal =
    (capitalGuess.status === 'answered' || capitalGuess.status === 'skipped') &&
    (capitalPlace.status === 'answered' || capitalPlace.status === 'skipped')

  nextState.phase = allBonusesTerminal
    ? 'revealed-bonus-complete'
    : 'revealed-bonus-available'

  if (
    capitalGuess.status === 'available' ||
    capitalGuess.status === 'draft' ||
    capitalGuess.status === 'submitting'
  ) {
    nextState.ui.activeStep = 'capital-guess'
  } else if (
    capitalPlace.status === 'available' ||
    capitalPlace.status === 'draft' ||
    capitalPlace.status === 'submitting'
  ) {
    nextState.ui.activeStep = 'capital-place'
  } else {
    nextState.ui.activeStep = 'daily-round'
  }

  return nextState
}

function buildStateFromPayload(
  payload: DailySessionPayload,
  drafts?: {
    capitalGuessDraft: string | null
    capitalPlacementDraft: MapPoint | null
  } | null,
  storedResolvedMainRound?: StoredResolvedMainRound | null,
): DailySessionState {
  const resolvedMainRound =
    payload.mainRound.hasGuessed &&
    payload.mainRound.confirmedPoint &&
    payload.mainRound.feedback
      ? {
          confirmedPoint: payload.mainRound.confirmedPoint,
          feedback: payload.mainRound.feedback,
        }
      : storedResolvedMainRound

  return normalizeState({
    dayKey: payload.dayKey,
    phase: 'booting',
    challenge: {
      targetCountryIso2: payload.challenge.targetCountryIso2,
      targetCountryName: payload.challenge.targetCountryName,
    },
    mainRound: {
      status: resolvedMainRound ? 'revealed' : 'ready',
      selectedPoint: resolvedMainRound?.confirmedPoint ?? null,
      confirmedPoint: resolvedMainRound?.confirmedPoint ?? null,
      feedback: resolvedMainRound?.feedback ?? null,
    },
    bonusRounds: {
      capitalGuess: {
        status: payload.bonusRounds.capitalGuess.status,
        options: payload.bonusRounds.capitalGuess.options ?? [],
        draftAnswer:
          payload.bonusRounds.capitalGuess.status === 'available'
            ? drafts?.capitalGuessDraft ?? null
            : null,
        answer: payload.bonusRounds.capitalGuess.result?.answer ?? null,
        isCorrect: payload.bonusRounds.capitalGuess.result?.isCorrect ?? null,
        correctAnswer:
          payload.bonusRounds.capitalGuess.result?.correctAnswer ?? null,
      },
      capitalPlace: {
        status: payload.bonusRounds.capitalPlace.status,
        draftPoint:
          payload.bonusRounds.capitalPlace.status === 'available'
            ? drafts?.capitalPlacementDraft ?? null
            : null,
        guessPoint: payload.bonusRounds.capitalPlace.result?.guessPoint ?? null,
        actualPoint: payload.bonusRounds.capitalPlace.result?.actualPoint ?? null,
        distanceKm: payload.bonusRounds.capitalPlace.result?.distanceKm ?? null,
        accuracyPercent:
          payload.bonusRounds.capitalPlace.result?.accuracyPercent ?? null,
      },
    },
    ui: {
      activeStep: 'daily-round',
      errorMessage: null,
    },
  })
}

export function dailySessionReducer(
  state: DailySessionState,
  action: DailySessionAction,
): DailySessionState {
  switch (action.type) {
    case 'DAYKEY_CHANGED':
      return createInitialDailySessionState(action.dayKey)
    case 'BOOTSTRAP_SESSION':
      return buildStateFromPayload(
        action.payload,
        action.drafts,
        action.storedResolvedMainRound,
      )
    case 'MAIN_POINT_SELECTED':
      if (state.mainRound.status !== 'ready') {
        return state
      }
      return {
        ...state,
        mainRound: {
          ...state.mainRound,
          selectedPoint: action.point,
        },
        ui: {
          ...state.ui,
          errorMessage: null,
        },
      }
    case 'MAIN_POINT_RESET':
      if (state.mainRound.status !== 'ready') {
        return state
      }
      return {
        ...state,
        mainRound: {
          ...state.mainRound,
          selectedPoint: null,
        },
      }
    case 'MAIN_CONFIRM_STARTED':
      return normalizeState({
        ...state,
        phase: 'submitting-main',
        mainRound: {
          ...state.mainRound,
          status: 'submitting',
          selectedPoint: action.point,
          confirmedPoint: action.point,
        },
        ui: {
          ...state.ui,
          errorMessage: null,
        },
      })
    case 'MAIN_SUBMIT_SUCCEEDED':
      return normalizeState({
        ...state,
        mainRound: {
          status: 'revealed',
          selectedPoint: action.point,
          confirmedPoint: action.point,
          feedback: action.feedback,
        },
      })
    case 'MAIN_SUBMIT_FAILED':
      return normalizeState({
        ...state,
        mainRound: {
          status: 'ready',
          selectedPoint: action.point,
          confirmedPoint: null,
          feedback: null,
        },
        ui: {
          ...state.ui,
          errorMessage: action.message ?? null,
        },
      })
    case 'CAPITAL_GUESS_DRAFT_SELECTED':
      return normalizeState({
        ...state,
        bonusRounds: {
          ...state.bonusRounds,
          capitalGuess: {
            ...state.bonusRounds.capitalGuess,
            status: 'draft',
            draftAnswer: action.answer,
          },
        },
      })
    case 'CAPITAL_GUESS_SUBMIT_STARTED':
      return normalizeState({
        ...state,
        bonusRounds: {
          ...state.bonusRounds,
          capitalGuess: {
            ...state.bonusRounds.capitalGuess,
            status: 'submitting',
          },
        },
        ui: {
          ...state.ui,
          errorMessage: null,
        },
      })
    case 'CAPITAL_GUESS_SUBMIT_SUCCEEDED':
    case 'CAPITAL_GUESS_SKIP_SUCCEEDED':
      return normalizeState({
        ...state,
        bonusRounds: {
          ...state.bonusRounds,
          capitalGuess: {
            ...state.bonusRounds.capitalGuess,
            status: action.type === 'CAPITAL_GUESS_SKIP_SUCCEEDED' ? 'skipped' : 'answered',
            draftAnswer: null,
            answer: action.result.answer,
            isCorrect: action.result.isCorrect,
            correctAnswer: action.result.correctAnswer,
          },
        },
      })
    case 'CAPITAL_PLACEMENT_DRAFT_SELECTED':
      return normalizeState({
        ...state,
        bonusRounds: {
          ...state.bonusRounds,
          capitalPlace: {
            ...state.bonusRounds.capitalPlace,
            status: 'draft',
            draftPoint: action.point,
          },
        },
      })
    case 'CAPITAL_PLACEMENT_DRAFT_RESET':
      return normalizeState({
        ...state,
        bonusRounds: {
          ...state.bonusRounds,
          capitalPlace: {
            ...state.bonusRounds.capitalPlace,
            status: 'available',
            draftPoint: null,
          },
        },
      })
    case 'CAPITAL_PLACEMENT_SUBMIT_STARTED':
      return normalizeState({
        ...state,
        bonusRounds: {
          ...state.bonusRounds,
          capitalPlace: {
            ...state.bonusRounds.capitalPlace,
            status: 'submitting',
          },
        },
        ui: {
          ...state.ui,
          errorMessage: null,
        },
      })
    case 'CAPITAL_PLACEMENT_SUBMIT_SUCCEEDED':
    case 'CAPITAL_PLACEMENT_SKIP_SUCCEEDED':
      return normalizeState({
        ...state,
        bonusRounds: {
          ...state.bonusRounds,
          capitalPlace: {
            ...state.bonusRounds.capitalPlace,
            status:
              action.type === 'CAPITAL_PLACEMENT_SKIP_SUCCEEDED'
                ? 'skipped'
                : 'answered',
            draftPoint: null,
            guessPoint: action.result.guessPoint,
            actualPoint: action.result.actualPoint,
            distanceKm: action.result.distanceKm,
            accuracyPercent: action.result.accuracyPercent ?? null,
          },
        },
      })
    case 'SET_ERROR':
      return normalizeState({
        ...state,
        bonusRounds: {
          ...state.bonusRounds,
          capitalGuess: {
            ...state.bonusRounds.capitalGuess,
            status:
              state.bonusRounds.capitalGuess.status === 'submitting'
                ? state.bonusRounds.capitalGuess.draftAnswer
                  ? 'draft'
                  : 'available'
                : state.bonusRounds.capitalGuess.status,
          },
          capitalPlace: {
            ...state.bonusRounds.capitalPlace,
            status:
              state.bonusRounds.capitalPlace.status === 'submitting'
                ? state.bonusRounds.capitalPlace.draftPoint
                  ? 'draft'
                  : 'available'
                : state.bonusRounds.capitalPlace.status,
          },
        },
        ui: {
          ...state.ui,
          errorMessage: action.message,
        },
      })
    default:
      return state
  }
}
