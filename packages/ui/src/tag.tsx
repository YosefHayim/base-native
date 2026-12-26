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
  label: string
  onClose: () => void
}

interface PressState {
  pressed: boolean
}

function TagClose({ label, onClose }: TagCloseProps) {
  const closeSide = 12
  const closeStrokeWidth = 1.5

  return (
    <Pressable
      accessibilityLabel={`Remove ${label}`}
      accessibilityRole="button"
      hitSlop={theme.actionGap}
      onPress={onClose}
      style={pickCloseLook}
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

function pickCloseLook({ pressed }: PressState) {
  if (pressed) {
    return [looks.close, looks.closePressed]
  }

  return looks.close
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
        <View style={[looks.tag, looks.closableTag]}>
          <Text numberOfLines={1} style={looks.label}>
            {label}
          </Text>
          <TagClose label={label} onClose={closePress} />
        </View>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance}>
      <TagFrame>
        <Text numberOfLines={1} style={looks.label}>
          {label}
        </Text>
      </TagFrame>
    </Entrance>
  )
}

const CLOSE_SIZE = 18

const looks = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    maxWidth: '100%',
    minHeight: 26,
    gap: theme.captionGap,
    backgroundColor: theme.secondary,
    borderRadius: 13,
    paddingHorizontal: 11,
  },
  closableTag: {
    paddingEnd: 4,
  },
  label: {
    flexShrink: 1,
    color: theme.secondaryForeground,
    fontSize: 13,
    fontWeight: '500',
  },
  close: {
    alignItems: 'center',
    justifyContent: 'center',
    width: CLOSE_SIZE,
    height: CLOSE_SIZE,
    borderRadius: CLOSE_SIZE / 2,
  },
  closePressed: {
    backgroundColor: theme.secondaryPressed,
  },
})
