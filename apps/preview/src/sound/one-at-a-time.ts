import { onOtherWindowPlays, tellOtherWindows } from './other-windows'

export interface PlayingTurn {
  stop: () => void
}

let currentTurn: PlayingTurn | null = null

function stopCurrentTurn() {
  currentTurn?.stop()
  currentTurn = null
}

// Only one thing plays: whatever starts stops what played before it. The phone
// on a component page is a window of its own, so windows tell each other too.
export function takeTurn(turn: PlayingTurn) {
  if (currentTurn == turn) {
    return
  }

  stopCurrentTurn()
  currentTurn = turn
  onOtherWindowPlays(stopCurrentTurn)
  tellOtherWindows()
}

export function giveUpTurn(turn: PlayingTurn) {
  if (currentTurn == turn) {
    currentTurn = null
  }
}

// Before a recording or under a ringing phone, in this window and the others.
export function silenceSounds() {
  const silence = { stop() {} }

  takeTurn(silence)
  giveUpTurn(silence)
}
