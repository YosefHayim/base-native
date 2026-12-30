import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'

import { useDesign } from '../design/design-provider'
import { useWords } from '../hooks/use-words'

export type Presence = 'online' | 'busy' | 'away' | 'offline'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    presenceMark: Record<Presence, string>
  }
}

interface PresenceMarkProps {
  presence: Presence
  side: number
  // Without it the mark stays silent, because the person's name says it.
  label?: string | undefined
  // The gap between the mark and the picture it lies on.
  ringWidth?: number
  style?: StyleProp<ViewStyle>
}

interface PresenceShapeProps {
  presence: Presence
}

// Every state has its own shape, so it is told without its color: a full disc,
// a disc with a bar, a moon and an empty ring.
export function PresenceMark({
  presence,
  side,
  label,
  ringWidth = 0,
  style,
}: PresenceMarkProps) {
  const design = useDesign()
  const outerSide = side + ringWidth * 2
  const plateLook = {
    width: outerSide,
    height: outerSide,
    borderRadius: outerSide / 2,
    padding: ringWidth,
  }
  const ringLook = ringWidth > 0 && { backgroundColor: design.background }
  const drawing = (
    <Svg fill="none" height={side} viewBox="0 0 12 12" width={side}>
      <PresenceShape presence={presence} />
    </Svg>
  )

  if (label == null) {
    return (
      <View
        aria-hidden={true}
        style={[styles.mark, plateLook, ringLook, style]}
      >
        {drawing}
      </View>
    )
  }

  return (
    <View
      accessible={true}
      aria-label={label}
      role="img"
      style={[styles.mark, plateLook, ringLook, style]}
    >
      {drawing}
    </View>
  )
}

function PresenceShape({ presence }: PresenceShapeProps) {
  const design = useDesign()

  switch (presence) {
    case 'online':
      return <Circle cx={6} cy={6} fill={ONLINE_COLOR} r={6} />

    case 'busy':
      return (
        <>
          <Circle cx={6} cy={6} fill={design.destructive} r={6} />
          <Rect
            fill={design.destructiveForeground}
            height={2.4}
            rx={1.2}
            width={7}
            x={2.5}
            y={4.8}
          />
        </>
      )

    case 'away':
      return (
        <Path
          d="M4.6 0.2A6 6 0 1 0 11.8 7.4A4.9 4.9 0 0 1 4.6 0.2Z"
          fill={AWAY_COLOR}
        />
      )

    case 'offline':
      return (
        <Circle
          cx={6}
          cy={6}
          r={4.8}
          stroke={design.mutedForeground}
          strokeWidth={2.4}
        />
      )
  }
}

const englishWords = {
  // Only heard, with a screen reader.
  online: 'Online',
  busy: 'Busy',
  away: 'Away',
  offline: 'Offline',
}

// What a screen reader says for each state, for the controls that show the mark.
export function usePresenceWords() {
  return useWords('presenceMark', englishWords)
}

// Green and amber mean the same in every brand, light or dark.
const ONLINE_COLOR = '#16a34a'
const AWAY_COLOR = '#e08a00'

const styles = StyleSheet.create({
  mark: {
    flexShrink: 0,
    pointerEvents: 'none',
  },
})
