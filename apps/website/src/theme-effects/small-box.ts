import type { EffectMoment } from './loop'

interface SmallBoxSettings {
  readMoment: (clockMilliseconds: number) => EffectMoment
  show: (moment: EffectMoment) => void
}

interface SmallBox {
  drawAt: (clockMilliseconds: number) => void
  rest: () => void
}

// Moves with the clock of the wall. The clock goes on while a box is out of view,
// so afterwards the box waits until the clock rests at the theme it shows. This
// way it never jumps, and all boxes keep their places in the round.
export function createSmallBox({
  readMoment,
  show,
}: SmallBoxSettings): SmallBox {
  let shown: EffectMoment = { newTheme: 'light', progress: 1 }
  let isWaiting = true

  show(shown)

  function change(moment: EffectMoment) {
    const isSameMoment =
      moment.newTheme == shown.newTheme && moment.progress == shown.progress

    if (isSameMoment) {
      return
    }

    shown = moment
    show(moment)
  }

  return {
    drawAt(clockMilliseconds) {
      const moment = readMoment(clockMilliseconds)
      const looksTheSame = readDarkness(moment) == readDarkness(shown)

      if (isWaiting && looksTheSame == false) {
        return
      }

      isWaiting = false
      change(moment)
    },

    // Only for a box that nobody sees: it finishes its movement at once.
    rest() {
      isWaiting = true
      change({ newTheme: shown.newTheme, progress: 1 })
    },
  }
}

// From 0 to 1. The start of the way to dark looks like the end of the way to light.
function readDarkness({ newTheme, progress }: EffectMoment): number {
  if (newTheme == 'dark') {
    return progress
  }

  return 1 - progress
}
