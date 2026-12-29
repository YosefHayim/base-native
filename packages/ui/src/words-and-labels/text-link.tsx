import { useState } from 'react'
import {
  type GestureResponderEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  type TextStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Text } from '../design/text'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { openOnPhone, opensBesidePage } from '../navigation/menu-button-link'
import { type LinkPlace, readLinkPlace } from './text-link-address'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    textLink: TextLinkWords
  }
}

interface TextLinkWords {
  leavesApp: string
}

const englishWords = {
  // Only heard, with a screen reader, after the words of the link.
  leavesApp: 'opens outside the app',
}

interface TextLinkProps {
  // The words of the link. It stands inside a Text, between other words.
  children: string
  // A page of the app such as /terms, or an address outside it.
  href: string
  // The app's own way to go to one of its pages.
  onOpenInApp?: (href: string) => void
  // For an address where the link can't know it, such as your own website.
  leavesApp?: boolean
  words?: SomeWords<TextLinkWords>
  style?: StyleProp<TextStyle>
}

export function TextLink({
  children,
  href,
  onOpenInApp,
  leavesApp,
  words: passedWords,
  style,
}: TextLinkProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('textLink', englishWords, passedWords)
  const isRightToLeft = useRightToLeft()
  const [isPressed, setIsPressed] = useState(false)
  const place = pickPlace(readLinkPlace(href), leavesApp)
  const isOutside = place == 'outside'

  function handlePress(event: GestureResponderEvent) {
    // The browser opens it in a new tab, as the person asked.
    if (Platform.OS == 'web' && opensBesidePage(event)) {
      return
    }

    if (isOutside || onOpenInApp == null) {
      openOnPhone(href)
      return
    }

    event.preventDefault()
    onOpenInApp(href)
  }

  function handlePressIn() {
    setIsPressed(true)
  }

  function handlePressOut() {
    setIsPressed(false)
  }

  if (place == 'refused') {
    return <Text style={style}>{children}</Text>
  }

  let spokenWords = children

  if (isOutside) {
    spokenWords = `${children}, ${words.leavesApp}`
  }

  return (
    <Text
      {...describeWebLink(href, isOutside)}
      accessibilityLabel={spokenWords}
      accessibilityRole="link"
      style={[looks.link, isPressed && looks.pressed, style]}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Text style={looks.words}>{children}</Text>
      {isOutside && writeArrow(isRightToLeft)}
    </Text>
  )
}

// A space that never breaks, so the arrow stays with the last word. The last
// sign asks for a plain arrow where a phone would draw an emoji.
const SPACE_THAT_HOLDS = '\u00A0'
const AS_PLAIN_TEXT = '\uFE0E'

function writeArrow(isRightToLeft: boolean): string {
  if (isRightToLeft) {
    return `${SPACE_THAT_HOLDS}↖${AS_PLAIN_TEXT}`
  }

  return `${SPACE_THAT_HOLDS}↗${AS_PLAIN_TEXT}`
}

function pickPlace(
  place: LinkPlace,
  leavesApp: boolean | undefined,
): LinkPlace {
  if (place == 'refused' || leavesApp == null) {
    return place
  }

  if (leavesApp) {
    return 'outside'
  }

  return 'in-app'
}

// React Native Web makes a real link of a text with an address, so it can be
// copied or opened in a new tab. React Native's own types don't know it.
function describeWebLink(href: string, isOutside: boolean): object {
  if (Platform.OS != 'web') {
    return {}
  }

  if (isOutside) {
    return { href, hrefAttrs: { rel: 'noreferrer', target: '_blank' } }
  }

  return { href }
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    link: {
      color: design.primaryInk,
    },
    pressed: {
      color: design.mutedForeground,
    },
    words: {
      textDecorationLine: 'underline',
    },
  })

  return looks
}

prepareLooks(describeLooks)
