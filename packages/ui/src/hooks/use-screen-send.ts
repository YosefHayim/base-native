import { useRef, useState } from 'react'

export interface ScreenProblem {
  message: string
  // The field the message belongs to. Without it, the message is about the whole screen.
  field?: string
}

// The app returns nothing when it worked, or the problem to show.
// biome-ignore lint/suspicious/noConfusingVoidType: an app's async function without a return gives void.
export type ScreenAnswer = ScreenProblem | undefined | void

export function useScreenSend(failedMessage: string) {
  const [isSending, setIsSending] = useState(false)
  const [problem, setProblem] = useState<ScreenProblem | null>(null)
  // A second press can come before React shows the first one.
  const isBusy = useRef(false)

  async function send(askApp: () => ScreenAnswer | Promise<ScreenAnswer>) {
    if (isBusy.current) {
      return
    }

    isBusy.current = true
    setIsSending(true)
    setProblem(null)

    try {
      const foundProblem = await askApp()

      if (foundProblem != null) {
        setProblem(foundProblem)
      }
    } catch {
      setProblem({ message: failedMessage })
    } finally {
      isBusy.current = false
      setIsSending(false)
    }
  }

  function clearProblem() {
    setProblem(null)
  }

  return { isSending, problem, setProblem, clearProblem, send }
}
