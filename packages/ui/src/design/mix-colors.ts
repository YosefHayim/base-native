import { Platform } from 'react-native'

interface MixedColors {
  from: string
  to: string
  // 0 is all of the first color, 1 all of the second.
  share: number
}

// On a web page a design color is only a name, var(--tm-foreground), so the
// browser has to do the mixing there. Only a drawing can use the answer: the
// style of a View on the web leaves a color-mix out.
export function mixColors({ from, to, share }: MixedColors): string {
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
