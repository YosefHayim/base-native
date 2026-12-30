import { useEffect, useState } from 'react'

// A phone still reads the new screen when it opens and drops words that come
// at the same moment.
const ARRIVING_MILLISECONDS = 600

// The title and the line, once the screen had the time to arrive.
export function useNewsAfterArriving(title: string, line: string | undefined) {
  const [hasArrived, setHasArrived] = useState(false)

  useEffect(function waitUntilArrived() {
    const timer = setTimeout(function arrive() {
      setHasArrived(true)
    }, ARRIVING_MILLISECONDS)

    return function leaveEarly() {
      clearTimeout(timer)
    }
  }, [])

  if (hasArrived == false) {
    return ''
  }

  if (line == null) {
    return title
  }

  return `${title}. ${line}`
}
