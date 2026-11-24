import { Pressable, StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

interface BadgeGroupProps {
  badge: string
  label: string
  onPress?: () => void
  entrance?: EntrancePreset
}

function BadgeChevron() {
  const chevronSide = 14
  const chevronStrokeWidth = 1.5

  return (
    <Svg height={chevronSide} viewBox="0 0 14 14" width={chevronSide}>
      <Path
        d="M5 3 L9 7 L5 11"
        fill="none"
        stroke={theme.foreground}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={chevronStrokeWidth}
      />
    </Svg>
  )
}

function BadgeGroupBody({ badge, label }: BadgeGroupProps) {
  return (
    <>
      <Text style={looks.badge}>{badge}</Text>
      <Text style={looks.label}>{label}</Text>
      <BadgeChevron />
    </>
  )
}

export function BadgeGroup({
  badge,
  label,
  onPress,
  entrance = 'rise',
}: BadgeGroupProps) {
  const press = onPress ?? null
  const hasPress = press != null

  if (hasPress) {
    return (
      <Entrance preset={entrance}>
        <Pressable accessibilityRole="button" onPress={press} style={looks.row}>
          <BadgeGroupBody badge={badge} label={label} />
        </Pressable>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance}>
      <View style={looks.row}>
        <BadgeGroupBody badge={badge} label={label} />
      </View>
    </Entrance>
  )
}

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: theme.actionGap,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    borderWidth: 1,
    paddingHorizontal: theme.fieldPaddingHorizontal,
    paddingVertical: theme.captionGap,
  },
  badge: {
    color: theme.foreground,
    backgroundColor: theme.accent,
    borderRadius: theme.radiusMedium,
    fontSize: theme.labelSize,
    fontWeight: '600',
    overflow: 'hidden',
    paddingHorizontal: theme.actionGap,
    paddingVertical: theme.captionGap,
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})
