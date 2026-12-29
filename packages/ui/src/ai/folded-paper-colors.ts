import { Platform } from 'react-native'
import type { Design } from '../design/design'
import { BACK_TONES, FRONT_TONES } from './folded-paper-picture'

interface PaperTone {
  paper: string
  line: string
}

type PaperDesign = Pick<Design, 'primaryInk' | 'secondary'>

interface MixedColors {
  from: string
  to: string
  // 0 is all of the first color, 1 all of the second.
  share: number
}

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

// On a web page a design color is only a name, var(--tm-foreground), so the
// browser has to do the mixing there.
function mixColors({ from, to, share }: MixedColors): string {
  if (Platform.OS == 'web') {
    return `color-mix(in srgb, ${from}, ${to} ${Math.round(share * 100)}%)`
  }

  if (isSixDigitHex(from) == false || isSixDigitHex(to) == false) {
    return from
  }

  const end = readChannels(to)

  const channels = readChannels(from).map(function mixChannel(start, index) {
    const mixed = start + ((end[index] ?? start) - start) * share

    return Math.round(mixed).toString(16).padStart(2, '0')
  })

  return `#${channels.join('')}`
}

function isSixDigitHex(color: string): boolean {
  return color.startsWith('#') && color.length == 7
}

function readChannels(hexColor: string): number[] {
  return [
    Number.parseInt(hexColor.slice(1, 3), 16),
    Number.parseInt(hexColor.slice(3, 5), 16),
    Number.parseInt(hexColor.slice(5, 7), 16),
  ]
}
