import { useContext } from 'react'
import {
  type GestureResponderEvent,
  Linking,
  Platform,
  type StyleProp,
  StyleSheet,
  type TextStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import {
  CODE_FONT,
  LINE_HEIGHT_SHARE,
  SharedReading,
  useLetterSize,
} from './markdown-reading'
import {
  isSafeLink,
  readPhrases,
  type SoftPhrase,
  softenLastWords,
} from './markdown-words'

interface MarkdownPhrasesProps {
  words: string
  isStillWriting?: boolean
  style?: StyleProp<TextStyle>
}

interface PhraseTextProps {
  phrase: SoftPhrase
}

export function MarkdownPhrases({
  words,
  isStillWriting = false,
  style,
}: MarkdownPhrasesProps) {
  const looks = useLooks(describeLooks)
  const letterSize = useLetterSize()
  const phrases = listShownPhrases(words, isStillWriting)
  const lettersLook = {
    fontSize: letterSize,
    lineHeight: letterSize * LINE_HEIGHT_SHARE,
  }

  return (
    <Text style={[looks.words, lettersLook, style]}>
      {phrases.map(function showPhrase(phrase, place) {
        const phraseKey = String(place)

        return <PhraseText key={phraseKey} phrase={phrase} />
      })}
    </Text>
  )
}

function listShownPhrases(
  words: string,
  isStillWriting: boolean,
): SoftPhrase[] {
  const phrases = readPhrases(words, isStillWriting)

  if (isStillWriting) {
    return softenLastWords(phrases)
  }

  return phrases.map(function showInFullInk(phrase) {
    return { ...phrase, opacity: 1 }
  })
}

function PhraseText({ phrase }: PhraseTextProps) {
  const looks = useLooks(describeLooks)
  const { onLinkPress } = useContext(SharedReading)
  const phraseLook = [
    looks.phrase,
    phrase.isBold && looks.bold,
    phrase.isItalic && looks.italic,
    phrase.isStruck && looks.struck,
    phrase.isCode && looks.code,
    phrase.opacity < 1 && { opacity: phrase.opacity },
  ]
  const { link } = phrase

  if (link == null || canPress(link, onLinkPress != null) == false) {
    return <Text style={phraseLook}>{phrase.words}</Text>
  }

  function handlePress(event: GestureResponderEvent) {
    if (onLinkPress != null) {
      event.preventDefault()
      onLinkPress(link ?? '')
      return
    }

    if (Platform.OS != 'web') {
      openLink(link ?? '')
    }
  }

  return (
    <Text
      {...describeWebLink(link)}
      accessibilityRole="link"
      onPress={handlePress}
      style={[phraseLook, looks.link]}
    >
      {phrase.words}
    </Text>
  )
}

// A page inside the app, such as /orders, needs the app to open it.
function canPress(link: string, hasLinkHandler: boolean): boolean {
  const isPlaceInApp = link.startsWith('/') || link.startsWith('#')

  return isSafeLink(link) || (isPlaceInApp && hasLinkHandler)
}

async function openLink(link: string) {
  try {
    await Linking.openURL(link)
  } catch (error) {
    // The phone may have no app for it.
    console.warn({ error })
  }
}

// React Native Web makes a real link of a text with an address, so it can be
// copied or opened in a new tab. React Native's own types don't know it.
function describeWebLink(link: string): object {
  if (Platform.OS != 'web') {
    return {}
  }

  return { href: link, hrefAttrs: { rel: 'noreferrer', target: '_blank' } }
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    words: {
      color: design.foreground,
    },
    phrase: {
      opacity: 1,
    },
    bold: {
      fontWeight: '600',
    },
    italic: {
      fontStyle: 'italic',
    },
    struck: {
      color: design.mutedForeground,
      textDecorationLine: 'line-through',
    },
    code: {
      paddingHorizontal: 5,
      paddingVertical: 1.5,
      borderRadius: 5,
      backgroundColor: design.secondary,
      color: design.secondaryForeground,
      fontFamily: CODE_FONT,
      fontSize: design.labelSize - 1,
    },
    link: {
      color: design.primaryInk,
      fontWeight: '500',
      textDecorationLine: 'underline',
    },
  })

  return looks
}

prepareLooks(describeLooks)
