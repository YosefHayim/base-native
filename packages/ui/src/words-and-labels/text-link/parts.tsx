// How a link in a text works. How it looks is in text-link.tsx.
import { type ReactNode, useState } from 'react'
import {
  type GestureResponderEvent,
  Platform,
  type StyleProp,
  type TextStyle,
} from 'react-native'

import type { SomeWords } from '../design/language'
import { useWords } from '../hooks/use-words'
import { openOnPhone, opensBesidePage } from '../navigation/menu-button-link'
import { Text } from './text'
import { type LinkPlace, readLinkPlace } from './text-link-address'
import { englishTextLinkWords, type TextLinkWords } from './text-link-words'

export interface TextLinkProps {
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

interface LinkTextProps extends Omit<TextLinkProps, 'children'> {
  // The words as they are said.
  spoken: string
  linkStyle: StyleProp<TextStyle>
  pressedStyle: StyleProp<TextStyle>
  // What the link shows. A link that leads outside the app can say so.
  children: (isOutside: boolean) => ReactNode
}

export function LinkText({
  spoken,
  href,
  onOpenInApp,
  leavesApp,
  words: passedWords,
  style,
  linkStyle,
  pressedStyle,
  children,
}: LinkTextProps) {
  const words = useWords('textLink', englishTextLinkWords, passedWords)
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

  // An address that is not safe to open stays words.
  if (place == 'refused') {
    return <Text style={style}>{spoken}</Text>
  }

  let spokenWords = spoken

  if (isOutside) {
    spokenWords = `${spoken}, ${words.leavesApp}`
  }

  return (
    <Text
      {...describeWebLink(href, isOutside)}
      accessibilityLabel={spokenWords}
      accessibilityRole="link"
      style={[linkStyle, isPressed && pressedStyle, style]}
      onPress={handlePress}
      onPressIn={function markPressed() {
        setIsPressed(true)
      }}
      onPressOut={function markReleased() {
        setIsPressed(false)
      }}
    >
      {children(isOutside)}
    </Text>
  )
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
