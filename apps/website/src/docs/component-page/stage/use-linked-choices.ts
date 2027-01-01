import { useLocalSearchParams } from 'expo-router'
import { useLayoutEffect, useMemo, useState } from 'react'

import type { Playground } from '@/docs/playground-section/playground'
import { showChosenStage } from './early-choices'
import { noChoices, readPageChoices } from './page-choices'
import { useIsWakingUp } from './use-was-built-ahead'

// What the link chose that opened this page. A page is built without choices,
// so they come right after its first drawing.
export function useLinkedChoices(playground: Playground | null) {
  const isWakingUp = useIsWakingUp()
  const wordsOfAddress = useLocalSearchParams()
  const [firstWords] = useState(wordsOfAddress)

  const linkedChoices = useMemo(
    function readOnce() {
      return readPageChoices(firstWords, playground)
    },
    [firstWords, playground],
  )

  useLayoutEffect(
    function endTheWait() {
      if (isWakingUp == false) {
        showChosenStage()
      }
    },
    [isWakingUp],
  )

  if (isWakingUp) {
    return noChoices
  }

  return linkedChoices
}
