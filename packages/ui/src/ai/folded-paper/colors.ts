import type { Design } from '../design/design'
import { mixColors } from '../design/mix-colors'
import { BACK_TONES, FRONT_TONES } from './folded-paper-picture'

interface PaperTone {
  paper: string
  line: string
}

type PaperDesign = Pick<Design, 'primaryInk' | 'secondary'>

const WHITE = '#ffffff'
const BLACK = '#000000'

// Panels cover each other, so their tones are solid and never see-through. The
// front is white paper with a little shade on it, or it would not show on a
// white page. The back has the ink of the design. Every edge catches some light.
export function mixPaperTones(design: PaperDesign): PaperTone[] {
  const whitePaper = mixColors({
    from: design.secondary,
    to: WHITE,
    share: 0.85,
  })
  const litBack = mixColors({ from: design.primaryInk, to: WHITE, share: 0.24 })

  function mixFrontTone(tone: number): PaperTone {
    const shade = tone / (FRONT_TONES - 1)
    const share = 0.05 + 0.5 * shade
    const paper = mixColors({ from: whitePaper, to: BLACK, share })
    const line = mixColors({ from: paper, to: WHITE, share: 0.5 })

    return { paper, line }
  }

  function mixBackTone(tone: number): PaperTone {
    const shade = tone / (BACK_TONES - 1)
    const paper = mixColors({ from: litBack, to: BLACK, share: 0.34 * shade })
    const line = mixColors({ from: paper, to: WHITE, share: 0.25 })

    return { paper, line }
  }

  const front = [...Array(FRONT_TONES).keys()].map(mixFrontTone)
  const back = [...Array(BACK_TONES).keys()].map(mixBackTone)

  return [...front, ...back]
}
