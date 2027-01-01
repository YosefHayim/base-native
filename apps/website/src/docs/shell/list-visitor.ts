const SIGNS_OF_A_VISITOR = ['wheel', 'pointerdown', 'keydown', 'focusin']

let lastMoveTime = Number.NEGATIVE_INFINITY

// The list goes to the open page by itself, but never away from under the hand
// of a visitor who moves it at the same moment.
export const listVisitor = {
  noteMove() {
    lastMoveTime = performance.now()
  },

  hasMovedSince(time: number) {
    return lastMoveTime >= time
  },

  follow(list: HTMLElement) {
    for (const sign of SIGNS_OF_A_VISITOR) {
      list.addEventListener(sign, listVisitor.noteMove, { passive: true })
    }

    return function stopFollowing() {
      for (const sign of SIGNS_OF_A_VISITOR) {
        list.removeEventListener(sign, listVisitor.noteMove)
      }
    }
  },
}
