import { StyleSheet } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { useDesign } from '../../design/design-provider'

export type ReplyVote = 'good' | 'bad'

interface ThumbProps {
  vote: ReplyVote
  isChosen: boolean
}

// The thumb of the icons, with a hand that can fill up.
export function Thumb({ vote, isChosen }: ThumbProps) {
  const design = useDesign()

  return (
    <Svg
      fill="none"
      height={THUMB_SIDE}
      stroke={pickInk(isChosen, design.primaryInk, design.mutedForeground)}
      strokeLinejoin="round"
      strokeWidth={1.6}
      style={vote == 'bad' && styles.pointingDown}
      viewBox="0 0 24 24"
      width={THUMB_SIDE}
    >
      <Path
        d={HAND}
        fill={pickInk(isChosen, design.primaryInk, design.transparent)}
      />
      <Path d={SLEEVE} strokeLinecap="round" />
    </Svg>
  )
}

function pickInk(isChosen: boolean, chosenInk: string, restingInk: string) {
  if (isChosen) {
    return chosenInk
  }

  return restingInk
}

const THUMB_SIDE = 18
const HAND =
  'M8.5 11l3-6.6a1 1 0 0 1 .9-.5c1.5 0 2.4 1.2 2.1 2.7L14 9.5h3.6a2.5 2.5 0 0 1 2.4 3L18.8 18a2.5 2.5 0 0 1-2.4 2H8.5z'
const SLEEVE = 'M5 11.5V20'

const styles = StyleSheet.create({
  pointingDown: {
    transform: [{ scaleY: -1 }],
  },
})
