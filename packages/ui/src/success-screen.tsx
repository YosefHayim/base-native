import {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { Announcement } from './announcement'
import { CopyButton } from './copy-button'
import type { CopyHandler } from './copy-text'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Illustration } from './illustration'
import type { SharedWords } from './language'
import { ScreenButton } from './screen-button'
import { ScreenFrame, type ScreenInsets } from './screen-frame'
import { Text } from './text'
import { useWords } from './use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    successScreen: SuccessWords
  }
}

export interface SuccessFact {
  label: string
  value: string
  // For a number that people need later. Shows a button that copies it.
  copyable?: boolean
}

export interface SuccessWords extends Pick<SharedWords, 'done' | 'copied'> {
  more: string
  copyValue: (label: string) => string
}

interface SuccessScreenProps {
  // What worked, such as "Your table is booked".
  title: string
  line?: string | undefined
  // What people want to check or keep: the amount, the date, a number.
  facts?: readonly SuccessFact[]
  onDone: () => void
  // A second, quiet way on, such as opening the booking.
  onMore?: (() => void) | undefined
  // A phone has no clipboard without a package, so the app copies.
  onCopy?: CopyHandler | undefined
  words?: Partial<SuccessWords> | undefined
  picture?: ReactNode
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

const englishWords = {
  more: 'See the details',
  // Only heard, with a screen reader.
  copyValue(label: string) {
    return `Copy: ${label}`
  },
}

const NO_FACTS: readonly SuccessFact[] = []

export function SuccessScreen({
  title,
  line,
  facts = NO_FACTS,
  onDone,
  onMore,
  onCopy,
  words: ownWords,
  picture,
  insets,
  style,
}: SuccessScreenProps) {
  const words = useWords('successScreen', englishWords, ownWords)
  const looks = useLooks(describeLooks)
  const spokenWords = useWordsAfterArriving(joinSentences(title, line))
  const { screen, isLow, measure } = useLowScreen()

  return (
    <View ref={screen} style={[looks.screen, style]} onLayout={measure}>
      <ScreenFrame
        footer={
          <View style={looks.ways}>
            <ScreenButton label={words.done} onPress={onDone} />

            {onMore != null && (
              <ScreenButton
                label={words.more}
                variant="quiet"
                onPress={onMore}
              />
            )}
          </View>
        }
        insets={insets}
        line={line}
        picture={picture ?? <DoneDrawing isSmall={isLow} />}
        title={title}
      >
        {facts.length > 0 && (
          <View style={looks.facts}>
            {facts.map(function showFact(fact) {
              return (
                <Fact
                  key={fact.label}
                  fact={fact}
                  words={words}
                  onCopy={onCopy}
                />
              )
            })}
          </View>
        )}

        <Announcement words={spokenWords} />
      </ScreenFrame>
    </View>
  )
}

// Lower than this, the large drawing would push the news out of sight.
const LOW_SCREEN = 480

// A browser window on a laptop, or a phone on its side. Known before the first
// picture, so nothing jumps.
function useLowScreen() {
  const screen = useRef<ViewInstance>(null)
  const [isLow, setIsLow] = useState(false)

  const measure = useCallback(function measure() {
    const height = screen.current?.offsetHeight ?? 0

    setIsLow(height > 0 && height < LOW_SCREEN)
  }, [])

  useLayoutEffect(measure, [measure])

  return { screen, isLow, measure }
}

function DoneDrawing({ isSmall }: { isSmall: boolean }) {
  const looks = useLooks(describeLooks)

  if (isSmall) {
    return (
      <Illustration
        entrance="none"
        size="sm"
        style={looks.smallDrawing}
        subject="done"
      />
    )
  }

  return <Illustration entrance="none" style={looks.drawing} subject="done" />
}

interface FactProps {
  fact: SuccessFact
  words: SuccessWords
  onCopy: CopyHandler | undefined
}

function Fact({ fact, words, onCopy }: FactProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.fact}>
      <View style={looks.factWords}>
        <Text style={looks.label}>{fact.label}</Text>
        <Text selectable={fact.copyable} style={looks.value}>
          {fact.value}
        </Text>
      </View>

      {fact.copyable && (
        <CopyButton
          copiedLabel={words.copied}
          entrance="none"
          label={words.copyValue(fact.label)}
          size="sm"
          style={looks.copyButton}
          text={fact.value}
          variant="icon"
          {...(onCopy != null && { onCopy })}
        />
      )}
    </View>
  )
}

// A phone still reads the new screen when it opens and drops words that come
// at the same moment.
const ARRIVING_MILLISECONDS = 600

function useWordsAfterArriving(words: string) {
  const [hasArrived, setHasArrived] = useState(false)

  useEffect(function waitUntilArrived() {
    const timer = setTimeout(function arrive() {
      setHasArrived(true)
    }, ARRIVING_MILLISECONDS)

    return function leaveEarly() {
      clearTimeout(timer)
    }
  }, [])

  if (hasArrived == false) {
    return ''
  }

  return words
}

function joinSentences(title: string, line: string | undefined) {
  if (line == null) {
    return title
  }

  return `${title}. ${line}`
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    // The drawing has empty room around it. Without that room it starts where
    // the title starts.
    drawing: {
      alignSelf: 'flex-start',
      marginStart: -32,
    },
    smallDrawing: {
      alignSelf: 'flex-start',
      marginTop: -12,
      marginBottom: -20,
      marginStart: -18,
    },
    screen: {
      flex: 1,
    },
    ways: {
      gap: 4,
    },
    facts: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    fact: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingVertical: 12,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    // The button has empty room at its side. Without it, the sign ends where
    // the line ends.
    copyButton: {
      marginEnd: -8,
    },
    // A long value goes below its label instead of being cut off.
    factWords: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      columnGap: 16,
      rowGap: 2,
    },
    label: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
    value: {
      maxWidth: '100%',
      color: design.foreground,
      fontSize: 16,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      lineHeight: 23,
    },
  })

  return looks
}

prepareLooks(describeLooks)
