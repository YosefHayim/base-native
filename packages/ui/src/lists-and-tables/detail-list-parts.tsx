// How a list of details copies and speaks. How it looks is in detail-list.tsx.
import { type ReactNode, useEffect, useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { copyText } from '../device/copy-text'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import { readTextDirection } from '../motion/moving-number-text'
import { Text } from '../words-and-labels/text'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    detailList: DetailListWords
  }
}

interface DetailListWords {
  notSet: string
  copy: string
  copied: string
}

const englishWords = {
  notSet: 'Not set',
}

export interface Detail {
  label: string
  // Null and an empty text show the words for a missing value.
  value: string | null
  // Drawn in place of the value, such as a badge. The value is then only said.
  content?: ReactNode
  copyable?: boolean
  // What is copied, when the value is written nicer than it is used.
  copyValue?: string
}

export type DetailListColumns = 'auto' | 'one'

export interface DetailListProps {
  details: readonly Detail[]
  columns?: DetailListColumns
  words?: SomeWords<DetailListWords>
  // A phone has no clipboard of its own, so there the app copies here.
  onCopy?: (text: string) => void | Promise<void>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function useDetailListWords(
  passedWords: SomeWords<DetailListWords> | undefined,
) {
  return useWords('detailList', englishWords, passedWords)
}

interface DetailRowFrameProps {
  detail: Detail
  copyLabel: string
  copiedLabel: string
  onCopy: DetailListProps['onCopy']
  // Of a row that can't be copied.
  style: StyleProp<ViewStyle>
  // Of a row that can be copied, and of the same row under a finger.
  copyStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  // The words of a row. The sign stands beside the value.
  showWords: (shownLabel: string, sign: ReactNode) => ReactNode
  showSign: (isCopied: boolean) => ReactNode
}

export function DetailRowFrame({
  detail,
  copyLabel,
  copiedLabel,
  onCopy,
  style,
  copyStyle,
  pressedStyle,
  showWords,
  showSign,
}: DetailRowFrameProps) {
  const [copyCount, setCopyCount] = useState(0)
  const [isCopied, setIsCopied] = useState(false)

  useEffect(
    function showLabelAgain() {
      if (copyCount == 0) {
        return
      }

      const copiedTimer = setTimeout(function forgetCopy() {
        setIsCopied(false)
      }, COPIED_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(copiedTimer)
      }
    },
    [copyCount],
  )

  const { label, value } = detail

  if (detail.copyable != true || value == null || value == '') {
    return <View style={style}>{showWords(label, null)}</View>
  }

  const copiedText = detail.copyValue ?? value

  async function handlePress() {
    const didCopy = await copyText(copiedText, onCopy)

    if (didCopy) {
      setIsCopied(true)
      setCopyCount(copyCount + 1)
    }
  }

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [copyStyle, pressed && pressedStyle]
  }

  let shownLabel = label
  let spokenWords = ''

  if (isCopied) {
    shownLabel = copiedLabel
    spokenWords = copiedLabel
  }

  return (
    <>
      <Pressable
        accessibilityLabel={`${label}, ${value}`}
        accessibilityHint={copyLabel}
        accessibilityRole="button"
        onPress={handlePress}
        style={pickRowLook}
      >
        {showWords(shownLabel, showSign(isCopied))}
      </Pressable>
      <Announcement words={spokenWords} />
    </>
  )
}

interface DetailValueProps {
  value: string
  style: StyleProp<TextStyle>
}

// A value is read in its own direction, such as a phone number in Hebrew.
export function DetailValue({ value, style }: DetailValueProps) {
  const writingDirection = readTextDirection(value)

  return <Text style={[style, { writingDirection }]}>{value}</Text>
}

const COPIED_MILLISECONDS = 1800
