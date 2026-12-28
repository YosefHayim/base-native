import { onOtherWindowPlays, tellOtherWindows } from './other-windows'

export interface SoundTurn {
  stop: () => void
}

let currentTurn: SoundTurn | null = null

function stopCurrentTurn() {
  currentTurn?.stop()
  currentTurn = null
}

// Only one thing plays or listens: whatever starts stops what was on before it.
// The phone on a component page is a window of its own, so windows tell each
// other too.
export function takeTurn(turn: SoundTurn) {
  if (currentTurn == turn) {
    return
  }

  stopCurrentTurn()
  currentTurn = turn
  onOtherWindowPlays(stopCurrentTurn)
  tellOtherWindows()
}

export function giveUpTurn(turn: SoundTurn) {
  if (currentTurn == turn) {
    currentTurn = null
  }
}

// Under a ringing phone, in this window and the others.
export function silenceSounds() {
  const silence = { stop() {} }

  takeTurn(silence)
  giveUpTurn(silence)
}
