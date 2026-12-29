import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { ScreenProblem } from '../hooks/use-screen-send'
import type { IdentityPicture } from './identity-check-piece'

interface PictureTaking {
  failedMessage: string
  // It came after the person went on, so nobody needs it any more.
  onLatePicture: (picture: IdentityPicture) => void
}

// A picture belongs to the press that asked for it. After stopTaking its answer
// doesn't count, whether it is a picture or a problem.
export function usePictureTaking({
  failedMessage,
  onLatePicture,
}: PictureTaking) {
  const [isTaking, setIsTaking] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  // A second press can come before React shows the first one.
  const isBusy = useRef(false)
  const pressNumber = useRef(0)

  function stopTaking() {
    pressNumber.current += 1
    isBusy.current = false
    setIsTaking(false)
    setProblem(null)
  }

  const stopWhenLeaving = useEffectEvent(stopTaking)

  useEffect(function stopWithScreen() {
    return function leave() {
      stopWhenLeaving()
    }
  }, [])

  async function take(
    askCamera: () => Promise<IdentityPicture | ScreenProblem>,
    onTaken: (picture: IdentityPicture) => void,
  ) {
    if (isBusy.current) {
      return
    }

    stopTaking()
    isBusy.current = true
    setIsTaking(true)

    const ownPressNumber = pressNumber.current
    const answer = await askSafely(askCamera, failedMessage)
    const isLate = pressNumber.current != ownPressNumber

    if (isLate) {
      if ('uri' in answer) {
        onLatePicture(answer)
      }

      return
    }

    stopTaking()

    if ('uri' in answer) {
      onTaken(answer)
      return
    }

    setProblem(answer.message)
  }

  return { isTaking, problem, take, stopTaking }
}

async function askSafely(
  askCamera: () => Promise<IdentityPicture | ScreenProblem>,
  failedMessage: string,
): Promise<IdentityPicture | ScreenProblem> {
  try {
    return await askCamera()
  } catch {
    return { message: failedMessage }
  }
}
