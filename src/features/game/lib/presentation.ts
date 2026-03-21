import type {
  GeoPoint,
  GuessFeedback,
  GuessSummaryModel,
  StatusPillModel,
  Tone,
  ViewportActionModel,
} from '../types'

export function formatGeoPointLabel(point: GeoPoint | null): string {
  if (!point) {
    return 'No pin placed yet'
  }

  return `${point.lat.toFixed(2)}°, ${point.lng.toFixed(2)}°`
}

export function getViewportActionModel({
  feedback,
  selectedPoint,
  pointForPanel,
  hasGuessedToday,
  isChallengeLoading,
  isGuessStatusLoading,
  challengeErrorMessage,
}: {
  feedback: GuessFeedback | null
  selectedPoint: GeoPoint | null
  pointForPanel: GeoPoint | null
  hasGuessedToday: boolean
  isChallengeLoading: boolean
  isGuessStatusLoading: boolean
  challengeErrorMessage: string | null
}): ViewportActionModel {
  if (challengeErrorMessage) {
    return {
      title: 'Round unavailable',
      body: challengeErrorMessage,
    }
  }

  if (isGuessStatusLoading) {
    return {
      title: 'Restoring today’s round',
      body: 'Checking your saved state before you can place or confirm a pin.',
    }
  }

  if (isChallengeLoading) {
    return {
      title: 'Loading today’s country',
      body: 'Preparing the daily round now.',
    }
  }

  if (hasGuessedToday) {
    if (!feedback) {
      return {
        title: 'Guess locked for today',
        body: 'A new round opens after your next 04:00 local reset.',
      }
    }

    return feedback.inside
      ? {
          title: 'Correct! You found it',
          body: `Your pin is inside the country. ${feedback.distanceKm.toFixed(1)} km · ${feedback.direction} · new round after 04:00 local`,
        }
      : {
          title: 'Guess locked for today',
          body: `${feedback.distanceKm.toFixed(1)} km ${feedback.direction} of the target · new round after 04:00 local`,
        }
  }

  if (selectedPoint) {
    return {
      title: 'Pin ready to submit',
      body: formatGeoPointLabel(pointForPanel),
    }
  }

  return {
    title: 'Place a pin',
    body: 'Tap the globe or map. Your confirm controls stay docked here.',
  }
}

function getSummaryTone(feedback: GuessFeedback | null): Tone {
  if (!feedback) {
    return 'neutral'
  }

  return feedback.inside ? 'success' : 'danger'
}

export function getGuessSummaryModel({
  feedback,
  selectedPoint,
  isGuessConfirmed,
  isChallengeLoading,
  isGuessStatusLoading,
  challengeErrorMessage,
}: {
  feedback: GuessFeedback | null
  selectedPoint: GeoPoint | null
  isGuessConfirmed: boolean
  isChallengeLoading: boolean
  isGuessStatusLoading: boolean
  challengeErrorMessage: string | null
}): GuessSummaryModel {
  if (challengeErrorMessage) {
    return {
      title: 'Round unavailable',
      body: challengeErrorMessage,
      badge: 'Unavailable',
      tone: 'danger',
      icon: '!',
      selectedPointLabel: formatGeoPointLabel(selectedPoint),
      verdict: 'Unavailable',
      distanceLabel: 'Unavailable',
      directionLabel: 'Unavailable',
      lockMessage: 'Reload later when the daily challenge is available again.',
    }
  }

  const tone = getSummaryTone(feedback)
  const title = feedback
    ? feedback.inside
      ? 'Correct! You found the country'
      : 'Missed the country'
    : isGuessStatusLoading
      ? 'Restoring your round'
      : isChallengeLoading
        ? 'Loading today’s round'
    : isGuessConfirmed
      ? 'Guess locked'
      : selectedPoint
        ? 'Pin ready to lock in'
        : 'Pick a spot to begin'
  const body = feedback
    ? feedback.inside
      ? 'Your pin landed inside the country boundary. You got it right, and this round is now locked.'
      : 'Your pin landed outside the country boundary. This round is complete and locked until the next reset.'
    : isGuessStatusLoading
      ? 'Checking whether this browser has already completed today’s round.'
      : isChallengeLoading
        ? 'Loading the target country and preparing the map or globe for interaction.'
    : isGuessConfirmed
      ? 'Your guess is locked in. Final feedback is being restored.'
      : selectedPoint
        ? 'Review the position and confirm when you are ready. You cannot change it after submission.'
        : 'Tap anywhere on the globe or map to place a pin. You only get one confirmed guess per day.'

  return {
    title,
    body,
    badge: feedback
      ? feedback.inside
        ? 'Correct guess'
        : 'Outside target'
      : isGuessStatusLoading || isChallengeLoading
        ? 'Preparing round'
      : 'Awaiting guess',
    tone,
    icon: feedback ? (feedback.inside ? '✓' : '↗') : '•',
    selectedPointLabel: formatGeoPointLabel(selectedPoint),
    verdict: feedback
      ? feedback.inside
        ? 'Inside'
        : 'Outside'
      : isGuessStatusLoading || isChallengeLoading
        ? 'Loading'
        : 'Pending',
    distanceLabel: feedback
      ? `${feedback.distanceKm.toFixed(1)} km`
      : isGuessStatusLoading || isChallengeLoading
        ? 'Loading...'
      : isGuessConfirmed
        ? 'Calculating...'
        : 'Awaiting guess',
    directionLabel: feedback
      ? feedback.direction
      : isGuessStatusLoading || isChallengeLoading
        ? 'Loading...'
      : isGuessConfirmed
        ? 'Calculating...'
        : 'Awaiting guess',
    lockMessage: feedback
      ? 'Next round opens after your next 04:00 local reset.'
      : isGuessStatusLoading || isChallengeLoading
        ? 'This panel will update as soon as the daily round is ready.'
      : 'Your result will lock here immediately after you confirm.',
  }
}

export function getStatusPillModels({
  feedback,
  selectedPoint,
  hasGuessedToday,
  isChallengeLoading,
  isGuessStatusLoading,
  challengeErrorMessage,
}: {
  feedback: GuessFeedback | null
  selectedPoint: GeoPoint | null
  hasGuessedToday: boolean
  isChallengeLoading: boolean
  isGuessStatusLoading: boolean
  challengeErrorMessage: string | null
}): StatusPillModel[] {
  return [
    {
      label: challengeErrorMessage
        ? 'Round unavailable'
        : isGuessStatusLoading || isChallengeLoading
          ? 'Loading round'
          : 'Today only',
    },
    {
      label: challengeErrorMessage
        ? 'Please retry later'
        : hasGuessedToday
          ? 'Locked for today'
          : isGuessStatusLoading || isChallengeLoading
            ? 'Checking status'
            : 'One guess available',
      accent: true,
    },
    {
      label: challengeErrorMessage
        ? 'No interaction'
        : feedback
          ? feedback.inside
            ? 'Inside target'
            : 'Outside target'
          : isGuessStatusLoading || isChallengeLoading
            ? 'Preparing board'
            : selectedPoint
              ? 'Pin ready'
              : 'Awaiting pin',
    },
  ]
}
