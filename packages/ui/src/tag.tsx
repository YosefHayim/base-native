import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

interface TagProps {
  label: string
  onClose?: () => void
  entrance?: EntrancePreset
}

interface TagCloseProps {
  onClose: () => void
}

function TagClose({ onClose }: TagCloseProps) {
  const closeSide = 12
  const closeStrokeWidth = 1.5

  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={theme.actionGap}
      onPress={onClose}
    >
      <Svg height={closeSide} viewBox="0 0 12 12" width={closeSide}>
        <Path
          d="M3 3 L9 9 M9 3 L3 9"
          stroke={theme.mutedForeground}
          strokeLinecap="round"
          strokeWidth={closeStrokeWidth}
        />
      </Svg>
    </Pressable>
  )
}

function TagFrame({ children }: { children: ReactNode }) {
  return <View style={looks.tag}>{children}</View>
}

export function Tag({ label, onClose, entrance = 'rise' }: TagProps) {
  const closePress = onClose ?? null
  const hasClose = closePress != null

  if (hasClose) {
    return (
      <Entrance preset={entrance}>
        <TagFrame>
          <Text style={looks.label}>{label}</Text>
          <TagClose onClose={closePress} />
        </TagFrame>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance}>
      <TagFrame>
        <Text style={looks.label}>{label}</Text>
      </TagFrame>
    </Entrance>
  )
}

const looks = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: theme.captionGap,
    backgroundColor: theme.accent,
    borderRadius: theme.radiusLarge,
    paddingHorizontal: theme.fieldPaddingHorizontal,
    paddingVertical: theme.captionGap,
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})
