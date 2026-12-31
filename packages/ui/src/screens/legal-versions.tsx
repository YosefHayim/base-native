import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../design/design/design'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text/text'
import { type LegalWords, useLegalWords } from './legal-screen/words'
import type { LegalSection } from './legal-sections'
import { countMinutesLeft, countWords } from './reading-time'

export type LegalVersion = 'short' | 'full'

interface LegalVersionsProps {
  // Counted, so each version can say how long it takes.
  sections: readonly LegalSection[]
  version: LegalVersion
  onChange: (version: LegalVersion) => void
  words?: Partial<LegalWords> | undefined
  style?: StyleProp<ViewStyle>
}

// "Full text" or "In short", and which of the two counts.
export function LegalVersions({
  sections,
  version,
  onChange,
  words: passedWords,
  style,
}: LegalVersionsProps) {
  const styles = useStyles(createStyles)
  const words = useLegalWords(passedWords)

  const shortTexts = sections.map(function pickShort(section) {
    return section.short
  })

  const fullTexts = sections.flatMap(function pickFull(section) {
    return [section.short, ...section.paragraphs]
  })

  const shortMinutes = countMinutesLeft({
    wordCount: countWords(shortTexts),
    readShare: 0,
  })

  const fullMinutes = countMinutesLeft({
    wordCount: countWords(fullTexts),
    readShare: 0,
  })

  let whatCounts = words.whatCounts

  if (version == 'short') {
    whatCounts = words.whatCountsInShort
  }

  return (
    <View style={style}>
      <View accessibilityRole="tablist" style={styles.tabs}>
        <VersionTab
          isChosen={version == 'full'}
          label={words.fullText}
          minutes={words.minutes(fullMinutes)}
          onPress={function chooseFull() {
            onChange('full')
          }}
        />
        <VersionTab
          isChosen={version == 'short'}
          label={words.shortVersion}
          minutes={words.minutes(shortMinutes)}
          onPress={function chooseShort() {
            onChange('short')
          }}
        />
      </View>

      <Text style={styles.whatCounts}>{whatCounts}</Text>
    </View>
  )
}

interface VersionTabProps {
  isChosen: boolean
  label: string
  minutes: string
  onPress: () => void
  style?: StyleProp<ViewStyle>
}

function VersionTab({
  isChosen,
  label,
  minutes,
  onPress,
  style,
}: VersionTabProps) {
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityRole="tab"
      aria-selected={isChosen}
      style={[styles.tab, isChosen && styles.tabChosen, style]}
      onPress={onPress}
    >
      <Text style={[styles.tabLabel, isChosen && styles.tabLabelChosen]}>
        {label}
      </Text>
      <Text style={styles.tabMinutes}>{minutes}</Text>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    tabs: {
      flexDirection: 'row',
      gap: 24,
      marginTop: 20,
      borderBottomWidth: 1,
      borderColor: design.border,
    },
    tab: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: -1,
      borderBottomWidth: 2,
      borderColor: design.transparent,
    },
    tabChosen: {
      borderColor: design.primaryInk,
    },
    tabLabel: {
      color: design.mutedForeground,
      fontSize: 15,
      fontWeight: '600',
    },
    tabLabelChosen: {
      color: design.foreground,
    },
    tabMinutes: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
    whatCounts: {
      marginTop: 16,
      marginBottom: 12,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
