// Follows the open source component of Untitled UI under the MIT License.
// Copyright (c) 2025 Untitled UI. Keep this note and the full license with it:
// https://github.com/touchmade/touchmade/blob/main/packages/ui/licenses/untitled-ui.txt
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
import { Entrance, type EntrancePreset } from '../motion/entrance'

interface BadgeGroupProps {
  badge: string
  label: string
  onPress?: () => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface PressState {
  pressed: boolean
}

function BadgeChevron() {
  const design = useDesign()
  const chevronSide = 14
  const chevronStrokeWidth = 1.5

  return (
    <Svg height={chevronSide} viewBox="0 0 14 14" width={chevronSide}>
      <Path
        d="M5 3 L9 7 L5 11"
        fill="none"
        stroke={design.mutedForeground}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={chevronStrokeWidth}
      />
    </Svg>
  )
}

function BadgeGroupBody({ badge, label }: BadgeGroupProps) {
  const looks = useLooks(describeLooks)

  return (
    <>
      <View style={looks.badgePlate}>
        <Text style={looks.badge}>{badge}</Text>
      </View>
      <Text numberOfLines={1} style={looks.label}>
        {label}
      </Text>
      <BadgeChevron />
    </>
  )
}

export function BadgeGroup({
  badge,
  label,
  onPress,
  style,
  entrance,
}: BadgeGroupProps) {
  const looks = useLooks(describeLooks)
  const press = onPress ?? null
  const hasPress = press != null

  function pickRowLook({ pressed }: PressState) {
    if (pressed) {
      return [looks.row, looks.rowPressed]
    }

    return looks.row
  }

  if (hasPress) {
    return (
      <Entrance preset={entrance} style={style}>
        <Pressable
          accessibilityRole="button"
          onPress={press}
          style={pickRowLook}
        >
          <BadgeGroupBody badge={badge} label={label} />
        </Pressable>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={style}>
      <View style={looks.row}>
        <BadgeGroupBody badge={badge} label={label} />
      </View>
    </Entrance>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      maxWidth: '100%',
      minHeight: 26,
      gap: design.actionGap,
      borderColor: design.border,
      borderRadius: 13,
      borderWidth: 1,
      paddingStart: 2,
      paddingEnd: design.captionGap,
    },
    rowPressed: {
      backgroundColor: design.accent,
    },
    badgePlate: {
      justifyContent: 'center',
      minHeight: 20,
      paddingHorizontal: design.actionGap,
      borderRadius: 10,
      backgroundColor: design.secondary,
    },
    badge: {
      color: design.secondaryForeground,
      fontSize: 13,
      fontWeight: '600',
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 13,
    },
  })

  return looks
}

prepareLooks(describeLooks)
