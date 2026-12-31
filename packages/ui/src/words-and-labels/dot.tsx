import { type StyleProp, View, type ViewStyle } from 'react-native'
import { useDesign } from '../design/touchmade'
import { Entrance, type EntrancePreset } from '../motion/entrance/entrance'
import {
  type Presence,
  PresenceMark,
  usePresenceWords,
} from '../people/presence-mark'

export type { Presence } from '../people/presence-mark'

export type DotSize = 'sm' | 'md' | 'lg' | 'xl'

interface DotProps {
  size?: DotSize
  presence?: Presence
  // Said by a screen reader, in place of the English word.
  presenceLabel?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Dot({
  size = 'md',
  presence,
  presenceLabel,
  style,
  entrance,
}: DotProps) {
  const design = useDesign()
  const presenceWords = usePresenceWords()
  const side = readDotSide(size)
  const radius = side / 2

  if (presence != null) {
    return (
      <Entrance preset={entrance} style={style}>
        <PresenceMark
          label={presenceLabel ?? presenceWords[presence]}
          presence={presence}
          side={side}
        />
      </Entrance>
    )
  }

  const dotStyle = {
    width: side,
    height: side,
    borderRadius: radius,
    backgroundColor: design.foreground,
  }

  return (
    <Entrance preset={entrance} style={[dotStyle, style]}>
      <View style={dotStyle} />
    </Entrance>
  )
}

function readDotSide(size: DotSize): number {
  switch (size) {
    case 'sm':
      return 6

    case 'md':
      return 8

    case 'lg':
      return 10

    case 'xl':
      return 12
  }
}
