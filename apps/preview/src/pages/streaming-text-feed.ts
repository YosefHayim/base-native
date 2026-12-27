import type { StreamingTextStatus } from 'base-native/streaming-text'
import { useEffect, useState } from 'react'

interface Arrival {
  letterCount: number
  status: StreamingTextStatus
}

// How a real model often sends its answer: a little, a pause, then a lot.
const PIECES = [
  { afterMilliseconds: 350, letterCount: 9 },
  { afterMilliseconds: 60, letterCount: 14 },
  { afterMilliseconds: 750, letterCount: 88 },
  { afterMilliseconds: 40, letterCount: 6 },
  { afterMilliseconds: 420, letterCount: 21 },
  { afterMilliseconds: 900, letterCount: 120 },
  { afterMilliseconds: 80, letterCount: 11 },
]

export function useUnevenAnswer(
  answer: string,
  firstStatus: 'streaming' | 'done',
) {
  const [arrival, setArrival] = useState<Arrival>(function pickFirstArrival() {
    if (firstStatus == 'done') {
      return { letterCount: answer.length, status: 'done' }
    }

    return { letterCount: 0, status: 'streaming' }
  })
  const { status } = arrival

  useEffect(
    function receiveAnswer() {
      if (status != 'streaming') {
        return
      }

      let pieceCount = 0
      let nextPiece = setTimeout(takePiece, 350)

      function takePiece() {
        const piece = PIECES[pieceCount % PIECES.length] ?? PIECES[0]

        if (piece == null) {
          return
        }

        pieceCount += 1

        setArrival(function addPiece(before) {
          return addLetters(before, piece.letterCount, answer.length)
        })

        nextPiece = setTimeout(takePiece, piece.afterMilliseconds)
      }

      return function stopReceiving() {
        clearTimeout(nextPiece)
      }
    },
    [answer, status],
  )

  function askAgain() {
    setArrival({
      letterCount: 0,
      status: 'streaming',
    })
  }

  function stop() {
    setArrival({ ...arrival, status: 'stopped' })
  }

  return {
    text: answer.slice(0, arrival.letterCount),
    status,
    askAgain,
    stop,
  }
}

function addLetters(
  before: Arrival,
  letterCount: number,
  answerLength: number,
): Arrival {
  if (before.status != 'streaming') {
    return before
  }

  const nextCount = before.letterCount + letterCount

  if (nextCount >= answerLength) {
    return { ...before, letterCount: answerLength, status: 'done' }
  }

  return { ...before, letterCount: nextCount }
}
