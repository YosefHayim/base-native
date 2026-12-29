import { useEffect, useState } from 'react'

type Load<Loaded> = (id: string | undefined) => Promise<Loaded>

// Asks one of the functions in the data folder when the screen opens.
export function useLoaded<Loaded>(load: Load<Loaded>, id?: string) {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [hasFailed, setHasFailed] = useState(false)
  const [tryCount, setTryCount] = useState(1)

  // Every new try asks again.
  useEffect(
    function loadWhenOpened() {
      let isStillOpen = tryCount > 0

      async function askForIt() {
        try {
          const arrived = await load(id)

          if (isStillOpen) {
            setLoaded(arrived)
          }
        } catch (error) {
          console.error({ error })

          if (isStillOpen) {
            setHasFailed(true)
          }
        }
      }

      askForIt()

      return function leave() {
        isStillOpen = false
      }
    },
    [load, id, tryCount],
  )

  function tryAgain() {
    setHasFailed(false)
    setTryCount(tryCount + 1)
  }

  return { loaded, setLoaded, hasFailed, tryAgain }
}
