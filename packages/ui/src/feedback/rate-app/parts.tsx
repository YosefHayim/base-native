// How asking for a rating works. How it looks is in rate-app.tsx.
import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  Platform,
  Pressable,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native'

import type { MobileAppStore } from '../../buttons/mobile-app-store-registry'
import type { ColorToken } from '../../design/design/design'
import type { SomeWords } from '../../design/language'
import { Announcement } from '../../device/announcement'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useScreenSend } from '../../hooks/use-screen-send'
import { useWords } from '../../hooks/use-words'
import { Icon, type IconName } from '../../icons/icon/icon'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { DoorPicture, type RateDoor } from './pictures'
import { pickStoreOfPhone } from './rules'
import { englishRateAppWords, pickRateLabel, type RateAppWords } from './words'

export interface RateAppProps {
  appName: string
  // Open your page in the store. When it fails, throw or reject.
  onOpenStore: () => void | Promise<void>
  // Open your own screen for messages, such as FeedbackScreen.
  onWriteToUs: () => void
  // Without it, the store of the phone.
  store?: MobileAppStore
  // Two pictures side by side, or two quiet lines between other settings.
  layout?: 'doors' | 'rows'
  words?: SomeWords<RateAppWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// One of the two ways: the store, or a message to the team.
export interface RateWay {
  door: RateDoor
  icon: IconName
  label: string
  note: string
  // The store is another app, the message is a screen of this one.
  role: 'link' | 'button'
  isWaiting: boolean
  onPress: () => void
}

interface RateAppBoxProps extends Omit<RateAppProps, 'layout'> {
  blockStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface RateAppContent {
  title: string
  ways: readonly RateWay[]
  problemMessage: string
}

interface RateWordsProps {
  style: StyleProp<TextStyle>
}

interface RateWaysProps {
  children: (way: RateWay, position: number) => ReactNode
}

interface RateDoorPressProps {
  way: RateWay
  style: StyleProp<ViewStyle>
  waitingStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface RateRowPressProps {
  way: RateWay
  style: StyleProp<ViewStyle>
  // While it is pressed or waits for the store.
  pressedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface RateRowEndProps {
  way: RateWay
  color: ColorToken
  width: number
}

const SharedRateApp = createContext<RateAppContent>({
  title: '',
  ways: [],
  problemMessage: '',
})

const SharedDoorTouch = createContext(false)

export function RateAppBox({
  appName,
  onOpenStore,
  onWriteToUs,
  store = pickStoreOfPhone(Platform.OS),
  words: passedWords,
  style,
  entrance,
  blockStyle,
  children,
}: RateAppBoxProps) {
  const words = useWords('rateApp', englishRateAppWords, passedWords)
  const { isSending, problem, send } = useScreenSend(words.storeFailed)
  const problemMessage = problem?.message ?? ''

  function openStore() {
    send(async function leaveForStore() {
      await onOpenStore()
    })
  }

  const ways: RateWay[] = [
    {
      door: 'store',
      icon: 'star',
      label: pickRateLabel(store, words),
      note: words.rateNote,
      role: 'link',
      isWaiting: isSending,
      onPress: openStore,
    },
    {
      door: 'team',
      icon: 'mail',
      label: words.writeToUs,
      note: words.writeNote,
      role: 'button',
      isWaiting: false,
      onPress: onWriteToUs,
    },
  ]
  const title = words.title(appName)

  return (
    <Entrance preset={entrance} style={[blockStyle, style]}>
      <SharedRateApp value={{ title, ways, problemMessage }}>
        {children}
      </SharedRateApp>
      <Announcement words={problemMessage} />
    </Entrance>
  )
}

export function RateAppTitle({ style }: RateWordsProps) {
  const { title } = useContext(SharedRateApp)

  return (
    <Text role="heading" style={style}>
      {title}
    </Text>
  )
}

// Draws each of the two ways.
export function RateWays({ children }: RateWaysProps) {
  const { ways } = useContext(SharedRateApp)

  return ways.map(children)
}

// Shows up when the store did not open.
export function RateAppProblem({ style }: RateWordsProps) {
  const { problemMessage } = useContext(SharedRateApp)

  if (problemMessage == '') {
    return null
  }

  return <Text style={style}>{problemMessage}</Text>
}

export function RateDoorPress({
  way,
  style,
  waitingStyle,
  children,
}: RateDoorPressProps) {
  const [isTouched, setIsTouched] = useState(false)

  function touch() {
    setIsTouched(true)
  }

  function letGo() {
    setIsTouched(false)
  }

  return (
    <Pressable
      accessibilityLabel={`${way.label}, ${way.note}`}
      accessibilityRole={way.role}
      aria-busy={way.isWaiting}
      style={[style, way.isWaiting && waitingStyle]}
      onHoverIn={touch}
      onHoverOut={letGo}
      onPress={way.onPress}
      onPressIn={touch}
      onPressOut={letGo}
    >
      <SharedDoorTouch value={isTouched}>{children}</SharedDoorTouch>
    </Pressable>
  )
}

// The picture moves while a finger or a pointer is on its door.
export function RateDoorPicture({ way }: { way: RateWay }) {
  const isTouched = useContext(SharedDoorTouch)

  return <DoorPicture door={way.door} isTouched={isTouched} />
}

export function RateRowPress({
  way,
  style,
  pressedStyle,
  children,
}: RateRowPressProps) {
  return (
    <Pressable
      accessibilityLabel={`${way.label}, ${way.note}`}
      accessibilityRole={way.role}
      aria-busy={way.isWaiting}
      style={function pickRowLook({ pressed }) {
        return [style, (pressed || way.isWaiting) && pressedStyle]
      }}
      onPress={way.onPress}
    >
      {children}
    </Pressable>
  )
}

// Says whether the row leaves the app or opens a screen of it.
export function RateRowEnd({ way, color, width }: RateRowEndProps) {
  const isRightToLeft = useRightToLeft()
  const name = pickRowEnd(way.role, isRightToLeft)

  return <Icon color={color} name={name} width={width} />
}

function pickRowEnd(role: 'link' | 'button', isRightToLeft: boolean): IconName {
  if (role == 'link') {
    return 'external-link'
  }

  if (isRightToLeft) {
    return 'chevron-left'
  }

  return 'chevron-right'
}
