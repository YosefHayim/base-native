import type { ReactNode } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { Entrance, type EntrancePreset } from './entrance'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { useWords } from './use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    tag: TagWords
  }
}

interface TagWords {
  removeTag: (label: string) => string
}

const englishWords = {
  // Only heard, with a screen reader.
  removeTag(label: string) {
    return `Remove ${label}`
  },
}

interface TagProps {
  label: string
  onClose?: () => void
  style?: StyleProp<ViewStyle>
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
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const words = useWords('tag', englishWords)
  const closeSide = 12
  const closeStrokeWidth = 1.5

  function pickCloseLook({ pressed }: PressState) {
    if (pressed) {
      return [looks.close, looks.closePressed]
    }

    return looks.close
  }

  return (
    <Pressable
      accessibilityLabel={words.removeTag(label)}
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

function TagFrame({ children }: { children: ReactNode }) {
  const looks = useLooks(describeLooks)

  return <View style={looks.tag}>{children}</View>
}

export function Tag({ label, onClose, style, entrance }: TagProps) {
  const looks = useLooks(describeLooks)
  const closePress = onClose ?? null
  const hasClose = closePress != null

  if (hasClose) {
    return (
      <Entrance preset={entrance} style={style}>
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
    <Entrance preset={entrance} style={style}>
      <TagFrame>
        <Text numberOfLines={1} style={looks.label}>
          {label}
        </Text>
      </TagFrame>
    </Entrance>
  )
}

const CLOSE_SIZE = 18

function describeLooks(theme: Theme) {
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

  return looks
}

prepareLooks(describeLooks)
