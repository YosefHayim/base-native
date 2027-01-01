import {
  Pressable,
  type PressableStateCallbackType,
  ScrollView,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../design/design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Icon } from '../icons/icon/icon'
import { Entrance } from '../motion/entrance/entrance'
import { Text } from '../words-and-labels/text/text'
import { type LegalWords, useLegalWords } from './legal-screen/words'
import type { LegalSection } from './legal-sections'

interface LegalContentsButtonProps {
  open: boolean
  // The title of the section on the screen. Without it, "Contents".
  whereAmI?: string | undefined
  onPress: () => void
  words?: Partial<LegalWords> | undefined
  style?: StyleProp<ViewStyle>
}

// Says which part is on the screen. A press shows all of them.
export function LegalContentsButton({
  open,
  whereAmI,
  onPress,
  words: passedWords,
  style,
}: LegalContentsButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const words = useLegalWords(passedWords)

  let label = words.contents
  let shownWords = whereAmI ?? words.contents
  let signName: 'chevron-down' | 'chevron-up' = 'chevron-down'

  if (open) {
    label = words.closeContents
    shownWords = words.contents
    signName = 'chevron-up'
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-expanded={open}
      style={[styles.contentsButton, style]}
      onPress={onPress}
    >
      <Text numberOfLines={1} style={styles.contentsButtonWords}>
        {shownWords}
      </Text>
      <Icon
        color={design.mutedForeground}
        height={16}
        name={signName}
        width={16}
      />
    </Pressable>
  )
}

interface LegalContentsProps {
  sections: readonly LegalSection[]
  currentSectionId?: string | null
  onOpen: (sectionId: string) => void
  words?: Partial<LegalWords> | undefined
  style?: StyleProp<ViewStyle>
}

// Every section by name, to jump to one.
export function LegalContents({
  sections,
  currentSectionId = null,
  onOpen,
  words: passedWords,
  style,
}: LegalContentsProps) {
  const styles = useStyles(createStyles)
  const words = useLegalWords(passedWords)

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [styles.contentsRow, pressed && styles.pressed]
  }

  return (
    <Entrance preset="fade" style={[styles.contents, style]}>
      <ScrollView contentContainerStyle={styles.contentsList}>
        {sections.map(function showRow(section, position) {
          const isCurrent = section.id == currentSectionId
          let spokenTitle = section.title

          if (section.changed) {
            spokenTitle = `${section.title}, ${words.changed}`
          }

          return (
            <Pressable
              accessibilityLabel={spokenTitle}
              accessibilityRole="button"
              aria-selected={isCurrent}
              key={section.id}
              style={pickRowLook}
              onPress={function openSection() {
                onOpen(section.id)
              }}
            >
              <Text style={styles.contentsNumber}>{position + 1}</Text>
              <Text
                style={[
                  styles.contentsTitle,
                  isCurrent && styles.contentsTitleCurrent,
                ]}
              >
                {section.title}
              </Text>
              {section.changed && (
                <Text style={styles.changed}>{words.changed}</Text>
              )}
            </Pressable>
          )
        })}
      </ScrollView>
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    contentsButton: {
      minHeight: TOUCH_SIDE,
      maxWidth: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 8,
    },
    contentsButtonWords: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
    },
    contents: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.background,
    },
    contentsList: {
      width: '100%',
      maxWidth: 560,
      alignSelf: 'center',
      paddingVertical: 12,
      paddingHorizontal: 24,
    },
    contentsRow: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    contentsNumber: {
      minWidth: 20,
      color: design.mutedForeground,
      fontSize: 15,
      fontVariant: ['tabular-nums'],
    },
    contentsTitle: {
      flex: 1,
      color: design.foreground,
      fontSize: 16,
      lineHeight: 22,
    },
    contentsTitleCurrent: {
      fontWeight: '700',
    },
    changed: {
      color: design.primaryInk,
      fontSize: 13,
      fontWeight: '600',
    },
    pressed: {
      opacity: 0.6,
    },
  })

  return styles
}

prepareStyles(createStyles)
