import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text/text'
import { type LegalWords, useLegalWords } from './legal-screen/words'
import type { LegalVersion } from './legal-versions'

export interface LegalSection {
  id: string
  title: string
  // The whole section in one plain sentence.
  short: string
  paragraphs: readonly string[]
  // Different since this person last agreed.
  changed?: boolean
}

interface LegalSectionsProps {
  sections: readonly LegalSection[]
  version?: LegalVersion
  // A press on a short section asks for its full text.
  onReadInFull?: (sectionId: string) => void
  // Hands over each section, so the page can jump to it.
  keepPart?: (sectionId: string, sectionView: ViewInstance | null) => void
  words?: Partial<LegalWords> | undefined
  style?: StyleProp<ViewStyle>
}

export function LegalSections({
  sections,
  version = 'full',
  onReadInFull,
  keepPart,
  words: passedWords,
  style,
}: LegalSectionsProps) {
  const words = useLegalWords(passedWords)

  if (sections.length == 0) {
    return null
  }

  return (
    <View style={style}>
      {sections.map(function showSection(section, position) {
        return (
          <Section
            changedLabel={words.changed}
            isFull={version == 'full'}
            key={section.id}
            number={position + 1}
            partRef={function handOver(sectionView) {
              keepPart?.(section.id, sectionView)
            }}
            section={section}
            onReadInFull={onReadInFull}
          />
        )
      })}
    </View>
  )
}

interface SectionProps {
  section: LegalSection
  number: number
  isFull: boolean
  changedLabel: string
  partRef: (sectionView: ViewInstance | null) => void
  onReadInFull: ((sectionId: string) => void) | undefined
  style?: StyleProp<ViewStyle>
}

function Section({
  section,
  number,
  isFull,
  changedLabel,
  partRef,
  onReadInFull,
  style,
}: SectionProps) {
  const styles = useStyles(createStyles)

  const heading = (
    <>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionNumber}>{number}</Text>
        <Text accessibilityRole="header" style={styles.sectionTitle}>
          {section.title}
        </Text>
        {section.changed && <Text style={styles.changed}>{changedLabel}</Text>}
      </View>
      <Text style={styles.short}>{section.short}</Text>
    </>
  )

  function pickSectionLook({ pressed }: PressableStateCallbackType) {
    return [styles.sectionShort, pressed && styles.pressed]
  }

  if (isFull == false) {
    return (
      <View ref={partRef} style={style}>
        <Pressable
          accessibilityRole="button"
          style={pickSectionLook}
          onPress={function openInFull() {
            onReadInFull?.(section.id)
          }}
        >
          {heading}
        </Pressable>
      </View>
    )
  }

  return (
    <View ref={partRef} style={[styles.sectionFull, style]}>
      {heading}

      <View style={styles.paragraphs}>
        {section.paragraphs.map(function showParagraph(paragraph) {
          return (
            <Text key={paragraph} selectable={true} style={styles.paragraph}>
              {paragraph}
            </Text>
          )
        })}
      </View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    sectionFull: {
      paddingTop: 24,
      paddingBottom: 20,
    },
    sectionShort: {
      paddingVertical: 16,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    sectionHeading: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 10,
    },
    sectionNumber: {
      color: design.mutedForeground,
      fontSize: 15,
      fontVariant: ['tabular-nums'],
      lineHeight: 21,
    },
    sectionTitle: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 15,
      fontWeight: '500',
      lineHeight: 21,
    },
    changed: {
      color: design.primaryInk,
      fontSize: 13,
      fontWeight: '600',
    },
    short: {
      marginTop: 6,
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: 27,
    },
    paragraphs: {
      gap: 12,
      marginTop: 14,
    },
    paragraph: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 24,
    },
    pressed: {
      opacity: 0.6,
    },
  })

  return styles
}

prepareStyles(createStyles)
