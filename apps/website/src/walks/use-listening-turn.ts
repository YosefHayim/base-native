import { useEffect, useEffectEvent } from 'react'

import { giveUpTurn, takeTurn } from '@/sound/one-at-a-time'

import { useIsAway } from './use-is-away'

// Dictation, a voice note and the camera all go through here, so only one of
// them is on at a time, only in the screen in front, and never together with a
// sound that plays. Stop is called as soon as one of these ends its turn.
export function useListeningTurn(isListening: boolean, stop: () => void) {
  const isAway = useIsAway()
  const stopListening = useEffectEvent(stop)

  useEffect(
    function listenAlone() {
      if (isListening == false) {
        return
      }

      if (isAway) {
        stopListening()
        return
      }

      const turn = {
        stop() {
          stopListening()
        },
      }

      takeTurn(turn)

      return function endTurn() {
        giveUpTurn(turn)
      }
    },
    [isListening, isAway],
  )
}
