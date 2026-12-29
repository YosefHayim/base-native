import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Entrance, type EntrancePreset } from '../motion/entrance'

interface BadgeLinkProps {
  badge: string
  label: string
  onPress?: () => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// One label in two parts: the filled start says what kind, the rest says what.
export function BadgeLink({
  badge,
  label,
  onPress,
  style,
  entrance,
}: BadgeLinkProps) {
  const looks = useLooks(describeLooks)

  if (onPress == null) {
    return (
      <Entrance preset={entrance} style={style}>
        <View style={looks.frame}>
          <BadgeLinkWords badge={badge} label={label} />
        </View>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={style}>
      <Pressable
        accessibilityLabel={`${badge} ${label}`}
        accessibilityRole="button"
        hitSlop={FINGER_ROOM}
        style={function pickFrameLook({ pressed }) {
          return [looks.frame, pressed && looks.pressedFrame]
        }}
        onPress={onPress}
      >
        <BadgeLinkWords badge={badge} label={label} />
        <Arrow />
      </Pressable>
    </Entrance>
  )
}

function BadgeLinkWords({ badge, label }: { badge: string; label: string }) {
  const looks = useLooks(describeLooks)

  return (
    <>
      <View style={looks.kind}>
        <Text style={looks.kindWords}>{badge}</Text>
      </View>
      <Text style={looks.label}>{label}</Text>
    </>
  )
}

// It points to where a press leads, so words without a press have none.
function Arrow() {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()

  return (
    <View
      aria-hidden={true}
      style={[looks.arrow, isRightToLeft && looks.mirrored]}
    >
      <Svg height={16} viewBox="0 0 16 16" width={16}>
        <Path
          d="M3 8h10M9 4l4 4-4 4"
          fill="none"
          stroke={design.foreground}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
        />
      </Svg>
    </View>
  )
}

const FINGER_ROOM = { top: 6, bottom: 6 }

export function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      flexDirection: 'row',
      alignItems: 'stretch',
      alignSelf: 'flex-start',
      maxWidth: '100%',
      minHeight: design.controlHeightSmall,
      borderWidth: 1,
      borderColor: design.chosenControl,
      borderRadius: design.radiusMedium,
      overflow: 'hidden',
    },
    pressedFrame: {
      backgroundColor: design.secondary,
    },
    kind: {
      justifyContent: 'center',
      paddingHorizontal: design.actionGap,
      backgroundColor: design.primary,
    },
    kindWords: {
      color: design.primaryForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
      fontWeight: '600',
    },
    // Long words take a second line.
    label: {
      flexShrink: 1,
      alignSelf: 'center',
      paddingHorizontal: design.actionGap,
      paddingVertical: 4,
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
      fontWeight: '500',
    },
    arrow: {
      justifyContent: 'center',
      paddingEnd: design.actionGap,
    },
    mirrored: {
      paddingStart: design.actionGap,
      paddingEnd: 0,
      transform: [{ scaleX: -1 }],
    },
  })

  return looks
}

prepareLooks(describeLooks)
