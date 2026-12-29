import type { ReactNode } from 'react'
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
import type { SomeWords } from '../design/language'
import { Text } from '../design/text'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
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
  onRemove?: () => void
  words?: SomeWords<TagWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface TagCloseProps {
  label: string
  words: SomeWords<TagWords> | undefined
  onRemove: () => void
}

interface PressState {
  pressed: boolean
}

function TagClose({ label, onRemove, words: ownWords }: TagCloseProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const words = useWords('tag', englishWords, ownWords)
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
      hitSlop={design.actionGap}
      onPress={onRemove}
      style={pickCloseLook}
    >
      <Svg height={closeSide} viewBox="0 0 12 12" width={closeSide}>
        <Path
          d="M3 3 L9 9 M9 3 L3 9"
          stroke={design.mutedForeground}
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

export function Tag({
  label,
  onRemove,
  words: ownWords,
  style,
  entrance,
}: TagProps) {
  const looks = useLooks(describeLooks)
  const closePress = onRemove ?? null
  const hasClose = closePress != null

  if (hasClose) {
    return (
      <Entrance preset={entrance} style={style}>
        <View style={[looks.tag, looks.closableTag]}>
          <Text numberOfLines={1} style={looks.label}>
            {label}
          </Text>
          <TagClose label={label} words={ownWords} onRemove={closePress} />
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    tag: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      maxWidth: '100%',
      minHeight: 26,
      gap: design.captionGap,
      backgroundColor: design.secondary,
      borderRadius: 13,
      paddingHorizontal: 11,
    },
    closableTag: {
      paddingEnd: 4,
    },
    label: {
      flexShrink: 1,
      color: design.secondaryForeground,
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
      backgroundColor: design.secondaryPressed,
    },
  })

  return looks
}

prepareLooks(describeLooks)
