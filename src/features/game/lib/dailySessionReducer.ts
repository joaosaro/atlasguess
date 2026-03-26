import type {
  CapitalGuessMutationResult,
  CapitalPlacementMutationResult,
  DailySessionPayload,
  DailySessionState,
  FlagMutationResult,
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
        flagDraft: string | null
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
  | { type: 'CAPITAL_GUESS_SUBMIT_FAILED'; message: string | null }
  | { type: 'CAPITAL_GUESS_RESOLVE_SUCCEEDED'; payload: CapitalGuessMutationResult }
  | { type: 'CAPITAL_PLACEMENT_DRAFT_SELECTED'; point: MapPoint }
  | { type: 'CAPITAL_PLACEMENT_DRAFT_RESET' }
  | { type: 'CAPITAL_PLACEMENT_SUBMIT_STARTED' }
  | { type: 'CAPITAL_PLACEMENT_SUBMIT_FAILED'; message: string | null }
  | {
      type: 'CAPITAL_PLACEMENT_RESOLVE_SUCCEEDED'
      payload: CapitalPlacementMutationResult
    }
  | { type: 'FLAG_DRAFT_SELECTED'; answerIso2: string }
  | { type: 'FLAG_SUBMIT_STARTED' }
  | { type: 'FLAG_SUBMIT_FAILED'; message: string | null }
  | { type: 'FLAG_RESOLVE_SUCCEEDED'; payload: FlagMutationResult }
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
      flag: {
        status: 'locked',
        options: [],
        draftAnswerIso2: null,
        answerIso2: null,
        correctAnswerIso2: null,
        isCorrect: null,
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
      flag: { ...state.bonusRounds.flag },
    },
    ui: { ...state.ui },
  }

  const mainRevealed = nextState.mainRound.status === 'revealed'
  const capitalGuess = nextState.bonusRounds.capitalGuess
  const capitalPlace = nextState.bonusRounds.capitalPlace
  const flag = nextState.bonusRounds.flag

  if (!mainRevealed) {
    capitalGuess.status = 'locked'
    capitalPlace.status = 'locked'
    flag.status = 'locked'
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
    capitalPlace.status !== 'skipped' &&
    flag.status !== 'answered' &&
    flag.status !== 'skipped'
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
    capitalPlace.status === 'answered' ||
    capitalPlace.status === 'skipped'
  ) {
    if (flag.status === 'locked') {
      flag.status = flag.options.length > 0 ? 'available' : 'locked'
    }
  } else if (flag.status !== 'answered' && flag.status !== 'skipped') {
    flag.status = 'locked'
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

  if (flag.status === 'available' && flag.draftAnswerIso2 !== null) {
    flag.status = 'draft'
  }

  const allBonusesTerminal =
    (capitalGuess.status === 'answered' || capitalGuess.status === 'skipped') &&
    (capitalPlace.status === 'answered' || capitalPlace.status === 'skipped') &&
    (flag.status === 'answered' || flag.status === 'skipped')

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
  } else if (
    flag.status === 'available' ||
    flag.status === 'draft' ||
    flag.status === 'submitting'
  ) {
    nextState.ui.activeStep = 'flag'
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
    flagDraft: string | null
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
      flag: {
        status: payload.bonusRounds.flag.status,
        options: payload.bonusRounds.flag.options ?? [],
        draftAnswerIso2:
          payload.bonusRounds.flag.status === 'available'
            ? drafts?.flagDraft ?? null
            : null,
        answerIso2: payload.bonusRounds.flag.result?.answerIso2 ?? null,
        correctAnswerIso2:
          payload.bonusRounds.flag.result?.correctAnswerIso2 ?? null,
        isCorrect: payload.bonusRounds.flag.result?.isCorrect ?? null,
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
    case 'CAPITAL_GUESS_SUBMIT_FAILED':
      return normalizeState({
        ...state,
        bonusRounds: {
          ...state.bonusRounds,
          capitalGuess: {
            ...state.bonusRounds.capitalGuess,
            status: state.bonusRounds.capitalGuess.draftAnswer ? 'draft' : 'available',
          },
        },
        ui: {
          ...state.ui,
          errorMessage: action.message,
        },
      })
    case 'CAPITAL_GUESS_RESOLVE_SUCCEEDED':
      return normalizeState({
        ...state,
        bonusRounds: {
          ...state.bonusRounds,
          capitalGuess: {
            ...state.bonusRounds.capitalGuess,
            status: action.payload.status,
            draftAnswer: null,
            answer: action.payload.result.answer,
            isCorrect: action.payload.result.isCorrect,
            correctAnswer: action.payload.result.correctAnswer,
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
    case 'CAPITAL_PLACEMENT_SUBMIT_FAILED':
      return normalizeState({
        ...state,
        bonusRounds: {
          ...state.bonusRounds,
          capitalPlace: {
            ...state.bonusRounds.capitalPlace,
            status: state.bonusRounds.capitalPlace.draftPoint ? 'draft' : 'available',
          },
        },
        ui: {
          ...state.ui,
          errorMessage: action.message,
        },
      })
    case 'CAPITAL_PLACEMENT_RESOLVE_SUCCEEDED':
      return normalizeState({
        ...state,
        bonusRounds: {
          ...state.bonusRounds,
          capitalPlace: {
            ...state.bonusRounds.capitalPlace,
            status: action.payload.status,
            draftPoint: null,
            guessPoint: action.payload.result.guessPoint,
            actualPoint: action.payload.result.actualPoint,
            distanceKm: action.payload.result.distanceKm,
            accuracyPercent: action.payload.result.accuracyPercent ?? null,
          },
        },
      })
    case 'FLAG_DRAFT_SELECTED':
      return normalizeState({
        ...state,
        bonusRounds: {
          ...state.bonusRounds,
          flag: {
            ...state.bonusRounds.flag,
            status: 'draft',
            draftAnswerIso2: action.answerIso2,
          },
        },
      })
    case 'FLAG_SUBMIT_STARTED':
      return normalizeState({
        ...state,
        bonusRounds: {
          ...state.bonusRounds,
          flag: {
            ...state.bonusRounds.flag,
            status: 'submitting',
          },
        },
        ui: {
          ...state.ui,
          errorMessage: null,
        },
      })
    case 'FLAG_SUBMIT_FAILED':
      return normalizeState({
        ...state,
        bonusRounds: {
          ...state.bonusRounds,
          flag: {
            ...state.bonusRounds.flag,
            status: state.bonusRounds.flag.draftAnswerIso2 ? 'draft' : 'available',
          },
        },
        ui: {
          ...state.ui,
          errorMessage: action.message,
        },
      })
    case 'FLAG_RESOLVE_SUCCEEDED':
      return normalizeState({
        ...state,
        bonusRounds: {
          ...state.bonusRounds,
          flag: {
            ...state.bonusRounds.flag,
            status: action.payload.status,
            draftAnswerIso2: null,
            answerIso2: action.payload.result.answerIso2,
            correctAnswerIso2: action.payload.result.correctAnswerIso2,
            isCorrect: action.payload.result.isCorrect,
          },
        },
      })
    case 'SET_ERROR':
      return {
        ...state,
        ui: {
          ...state.ui,
          errorMessage: action.message,
        },
      }
    default:
      return state
  }
}
