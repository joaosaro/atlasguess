const ROLLOVER_HOUR = 4

export function computeLocalDayKey(now = new Date()): string {
  const local = new Date(now)

  if (local.getHours() < ROLLOVER_HOUR) {
    local.setDate(local.getDate() - 1)
  }

  const year = local.getFullYear()
  const month = String(local.getMonth() + 1).padStart(2, '0')
  const day = String(local.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}
