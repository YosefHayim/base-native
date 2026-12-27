import { useEffect, useState } from 'react'

const STEP_MILLISECONDS = 110
const STEPS_PER_WORD = 3

// Stands in for the microphone: says the words one by one, louder in the middle
// of a word and quiet between two.
const LEVELS_IN_WORD = [0.55, 0.92, 0.28]

export function usePlayedVoice(words: readonly string[]) {
  const [isListening, setIsListening] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(
    function speak() {
      if (isListening == false) {
        return undefined
      }

      const speaking = setInterval(function sayNext() {
        setStep(function goOn(currentStep) {
          return currentStep + 1
        })
      }, STEP_MILLISECONDS)

      return function fallSilent() {
        clearInterval(speaking)
      }
    },
    [isListening],
  )

  function changeListening(isNowListening: boolean) {
    setIsListening(isNowListening)

    if (isNowListening) {
      setStep(0)
    }
  }

  const saidCount = Math.floor(step / STEPS_PER_WORD)
  const isSilent = isListening == false || saidCount >= words.length
  let level = 0.06

  if (isSilent == false) {
    const loudness = LEVELS_IN_WORD[step % STEPS_PER_WORD] ?? 0

    level = loudness - (saidCount % 3) * 0.12
  }

  return {
    heardWords: words.slice(0, saidCount).join(' '),
    level,
    isListening,
    changeListening,
  }
}
