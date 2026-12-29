// 65 seconds read as 1:05, and 75 minutes as 1:15:00.
export function writeDuration(seconds: number): string {
  const wholeSeconds = Math.max(Math.floor(seconds), 0)
  const hours = Math.floor(wholeSeconds / 3600)
  const minutes = Math.floor(wholeSeconds / 60) % 60
  const restSeconds = String(wholeSeconds % 60).padStart(2, '0')

  if (hours == 0) {
    return `${minutes}:${restSeconds}`
  }

  return `${hours}:${String(minutes).padStart(2, '0')}:${restSeconds}`
}
