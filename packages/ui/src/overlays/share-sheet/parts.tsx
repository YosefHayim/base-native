// How a share sheet works. How it looks is in share-sheet.tsx.
import { type ReactNode, useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  ScrollView,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useWords } from '../hooks/use-words'
import type { IconName } from '../icons/icon'
import type { DrawnPerson } from '../people/person-drawing'
import { pickTileWidth, TILE_WIDTH } from './share-sheet-rules'
import {
  englishShareSheetWords,
  type ShareSheetWords,
} from './share-sheet-words'

export interface SharePerson {
  id: string
  name: string
  picture?: ReactNode
  // Draws their face, as in Avatar, in place of the initials.
  person?: Partial<DrawnPerson> | undefined
  onPress?: () => unknown
}

export interface ShareTarget {
  id: string
  label: string
  icon: IconName
  onPress?: () => unknown
}

export interface ShareAction {
  id: string
  label: string
  icon: IconName
  variant?: 'default' | 'destructive'
  onPress?: () => unknown
}

export interface SharePanelProps {
  title: string
  url?: string
  description?: string
  picture?: ReactNode
  people?: readonly SharePerson[]
  targets?: readonly ShareTarget[]
  actions?: readonly ShareAction[]
  words?: SomeWords<ShareSheetWords>
  style?: StyleProp<ViewStyle>
}

export interface ShareSheetProps extends SharePanelProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export type SendState = 'sending' | 'sent' | 'failed'

interface Sending {
  key: string
  name: string
  send: (() => unknown) | undefined
}

interface ShareButtonProps {
  name: string
  state: SendState | undefined
  stateWords: string
  width: number
  onPress: () => void
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface ShareRowButtonProps {
  onPress: () => void
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface TileRowProps {
  tileCount: number
  // The look of the tiles going on in lines, on the web.
  linesStyle: StyleProp<ViewStyle>
  // The look of the row that is swiped, on a phone.
  rowStyle: StyleProp<ViewStyle>
  tilesStyle: StyleProp<ViewStyle>
  children: (tileWidth: number) => ReactNode
}

// Sends each thing once, remembers how it went, and says it to a screen reader.
export function useShareSending(
  passedWords: SomeWords<ShareSheetWords> | undefined,
) {
  const words = useWords('shareSheet', englishShareSheetWords, passedWords)
  const [sendStates, setSendStates] = useState<
    Partial<Record<string, SendState>>
  >({})
  const [spokenWords, setSpokenWords] = useState('')
  const startedKeys = useRef(new Set<string>())

  function rememberState(key: string, state: SendState) {
    setSendStates(function addState(states) {
      return { ...states, [key]: state }
    })
  }

  async function sendOnce({ key, name, send }: Sending) {
    if (startedKeys.current.has(key)) {
      return
    }

    startedKeys.current.add(key)
    rememberState(key, 'sending')

    try {
      await send?.()
    } catch {
      startedKeys.current.delete(key)
      rememberState(key, 'failed')
      setSpokenWords(`${name}: ${words.tryAgain}`)
      return
    }

    rememberState(key, 'sent')
    setSpokenWords(words.sentTo(name))
  }

  function readWords(key: string, finishedLabel: string) {
    const state = sendStates[key]

    switch (state) {
      case 'sending':
        return words.sending

      case 'sent':
        return finishedLabel

      case 'failed':
        return words.tryAgain
    }

    return ''
  }

  const announcement = <Announcement words={spokenWords} />

  return { words, sendStates, sendOnce, readWords, announcement }
}

// A tile that is heard with its name and with how the sending went.
export function ShareButton({
  name,
  state,
  stateWords,
  width,
  onPress,
  style,
  pressedStyle,
  children,
}: ShareButtonProps) {
  function pickTileLook({ pressed }: PressableStateCallbackType) {
    return [style, { width }, pressed && pressedStyle]
  }

  let spokenName = name

  if (stateWords != '') {
    spokenName = `${name}, ${stateWords}`
  }

  return (
    <Pressable
      accessibilityLabel={spokenName}
      accessibilityRole="button"
      aria-busy={state == 'sending'}
      aria-disabled={state == 'sent'}
      onPress={onPress}
      style={pickTileLook}
    >
      {children}
    </Pressable>
  )
}

export function ShareRowButton({
  onPress,
  style,
  pressedStyle,
  children,
}: ShareRowButtonProps) {
  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [style, pressed && pressedStyle]
  }

  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={pickRowLook}>
      {children}
    </Pressable>
  )
}

export function ShareTileRow({
  tileCount,
  linesStyle,
  rowStyle,
  tilesStyle,
  children,
}: TileRowProps) {
  const [rowWidth, setRowWidth] = useState(0)
  const tileWidth = pickTileWidth({ rowWidth, tileCount })

  function rememberWidth(event: LayoutChangeEvent) {
    setRowWidth(event.nativeEvent.layout.width)
  }

  // A mouse can't swipe a row, so on the web the tiles go on in a second line.
  if (Platform.OS == 'web') {
    return <View style={linesStyle}>{children(TILE_WIDTH)}</View>
  }

  return (
    <ScrollView
      contentContainerStyle={tilesStyle}
      horizontal
      onLayout={rememberWidth}
      showsHorizontalScrollIndicator={false}
      style={rowStyle}
    >
      {children(tileWidth)}
    </ScrollView>
  )
}
