import { type ReactNode, useEffect, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { CopyButton } from '../buttons/copy-button'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { Announcement } from '../device/announcement'
import type { CopyForApp } from '../device/copy-text'
import { useWords } from '../hooks/use-words'
import { Illustration } from '../illustrations/illustration'
import { Text } from '../words-and-labels/text'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import type { ScreenInsets } from './screen-insets'
import { useScreenHeight } from './use-screen-height'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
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
  onCopy?: CopyForApp | undefined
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
  words: passedWords,
  picture,
  insets,
  style,
}: SuccessScreenProps) {
  const words = useWords('successScreen', englishWords, passedWords)
  const styles = useStyles(createStyles)
  const spokenWords = useWordsAfterArriving(joinSentences(title, line))
  // The large drawing would push the news out of sight there.
  const { screen, isLow, measure } = useScreenHeight()

  return (
    <View ref={screen} style={[styles.screen, style]} onLayout={measure}>
      <ScreenFrame
        footer={
          <View style={styles.ways}>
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
        placement="middle"
        title={title}
      >
        {facts.length > 0 && (
          <View style={styles.facts}>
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

function DoneDrawing({ isSmall }: { isSmall: boolean }) {
  const styles = useStyles(createStyles)

  if (isSmall) {
    return (
      <Illustration
        entrance="none"
        size="sm"
        style={styles.smallDrawing}
        subject="done"
      />
    )
  }

  return <Illustration entrance="none" subject="done" />
}

interface FactProps {
  fact: SuccessFact
  words: SuccessWords
  onCopy: CopyForApp | undefined
}

function Fact({ fact, words, onCopy }: FactProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.fact}>
      <View style={styles.factWords}>
        <Text style={styles.label}>{fact.label}</Text>
        <Text selectable={fact.copyable} style={styles.value}>
          {fact.value}
        </Text>
      </View>

      {fact.copyable && (
        <CopyButton
          words={{ copied: words.copied }}
          entrance="none"
          label={words.copyValue(fact.label)}
          size="sm"
          style={styles.copyButton}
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // The drawing has empty room above and below it, which a low screen lacks.
    smallDrawing: {
      marginTop: -12,
      marginBottom: -20,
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

  return styles
}

prepareStyles(createStyles)
