import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { CopyButton } from '../buttons/copy-button/copy-button'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import type { CopyForApp } from '../device/copy-text'
import { Text } from '../words-and-labels/text/text'
import { type SuccessWords, useSuccessWords } from './success-screen/words'

export interface SuccessFact {
  label: string
  value: string
  // For a number that people need later. Shows a button that copies it.
  copyable?: boolean
}

interface SuccessFactsProps {
  facts?: readonly SuccessFact[]
  // A phone has no clipboard without a package, so the app copies.
  onCopy?: CopyForApp | undefined
  words?: Partial<SuccessWords> | undefined
  style?: StyleProp<ViewStyle>
}

const NO_FACTS: readonly SuccessFact[] = []

// What people want to check or keep: the amount, the date, a number.
export function SuccessFacts({
  facts = NO_FACTS,
  onCopy,
  words: passedWords,
  style,
}: SuccessFactsProps) {
  const words = useSuccessWords(passedWords)
  const styles = useStyles(createStyles)

  if (facts.length == 0) {
    return null
  }

  return (
    <View style={[styles.facts, style]}>
      {facts.map(function showFact(fact) {
        return (
          <Fact key={fact.label} fact={fact} words={words} onCopy={onCopy} />
        )
      })}
    </View>
  )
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
