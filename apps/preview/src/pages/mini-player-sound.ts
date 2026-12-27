import { useEffect, useState } from 'react'

interface PretendSound {
  seconds: number
  startPosition?: number
}

const REPORT_MILLISECONDS = 500

// Stands in for the sound of a real app: like a phone's player, it reports its
// place only twice a second.
export function usePretendSound({ seconds, startPosition = 0 }: PretendSound) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [position, setPosition] = useState(startPosition)
  const hasEnded = position >= seconds

  if (hasEnded && isPlaying) {
    setIsPlaying(false)
  }

  useEffect(
    function reportWhilePlaying() {
      if (isPlaying == false) {
        return
      }

      let lastReportAt = Date.now()

      const reports = setInterval(function reportPlace() {
        const now = Date.now()
        const passedSeconds = (now - lastReportAt) / 1000

        lastReportAt = now
        setPosition(function addPassedTime(before) {
          return Math.min(before + passedSeconds, seconds)
        })
      }, REPORT_MILLISECONDS)

      return function stopReporting() {
        clearInterval(reports)
      }
    },
    [isPlaying, seconds],
  )

  return { isPlaying, setIsPlaying, position, setPosition }
}
