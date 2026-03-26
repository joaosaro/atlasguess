const ROLLOVER_HOUR = 0

export function computeLocalDayKey(now = new Date()): string {
  const local = new Date(now)

  const year = local.getFullYear()
  const month = String(local.getMonth() + 1).padStart(2, '0')
  const day = String(local.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function getNextLocalDayKeyUpdateTime(now = new Date()): Date {
  const next = new Date(now)
  next.setHours(ROLLOVER_HOUR, 0, 0, 0)

  if (now >= next) {
    next.setDate(next.getDate() + 1)
  }

  return next
}
