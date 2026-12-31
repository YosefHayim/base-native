import type { ReactNode } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Icon } from '../../icons/icon/icon'
import type { IconName } from '../../icons/icon/registry'
import { CheckIcon } from '../../icons/single/check-glyph'
import { Text } from '../../words-and-labels/text/text'
import { useWhatsNewWords, type WhatsNewWords } from '../whats-new-screen/words'
import { useOpenChange } from './parts'

export interface WhatsNewChange {
  title: string
  line: string
  sign: IconName
  // The new part itself, working, so people try it before they leave.
  picture?: ReactNode
  // Goes to the place where the change lives.
  onTry?: () => void
}

interface ListOfChangesProps {
  changes: readonly WhatsNewChange[]
  words?: Partial<WhatsNewWords> | undefined
  style?: StyleProp<ViewStyle>
}

// What is new, one under the other, each with its sign.
export function ListOfChanges({
  changes,
  words: passedWords,
  style,
}: ListOfChangesProps) {
  const words = useWhatsNewWords(passedWords)
  const styles = useStyles(createStyles)

  if (changes.length == 0) {
    return null
  }

  return (
    <View style={[styles.changes, style]}>
      {changes.map(function showChange(change) {
        return (
          <Change
            change={change}
            isFirst={change == changes[0]}
            key={change.title}
            words={words}
          />
        )
      })}
    </View>
  )
}

interface ChangeProps {
  change: WhatsNewChange
  isFirst: boolean
  words: WhatsNewWords
}

function Change({ change, isFirst, words }: ChangeProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const { isOpened, openLabel, spokenLabel, openChange } = useOpenChange({
    title: change.title,
    words,
    onTry: change.onTry,
  })

  return (
    <View style={styles.change}>
      <View style={styles.sign}>
        <Icon
          color={design.foreground}
          height={24}
          name={change.sign}
          width={24}
        />
      </View>

      <View style={[styles.inside, isFirst == false && styles.hairline]}>
        <Text accessibilityRole="header" style={styles.title}>
          {change.title}
        </Text>
        <Text style={styles.line}>{change.line}</Text>

        {change.picture != null && (
          <View style={styles.picture}>{change.picture}</View>
        )}

        {change.onTry != null && (
          <Pressable
            accessibilityLabel={spokenLabel}
            accessibilityRole="button"
            style={styles.open}
            onPress={openChange}
          >
            <Text style={[styles.openWords, isOpened && styles.openedWords]}>
              {openLabel}
            </Text>
            {isOpened && (
              <CheckIcon
                color={design.mutedForeground}
                height={16}
                width={16}
              />
            )}
          </Pressable>
        )}
      </View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    changes: {
      marginTop: -8,
    },
    change: {
      flexDirection: 'row',
      gap: 16,
    },
    sign: {
      paddingTop: 20,
    },
    inside: {
      flex: 1,
      paddingVertical: 20,
    },
    hairline: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    title: {
      color: design.foreground,
      fontSize: 17,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 24,
    },
    line: {
      paddingTop: 2,
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 22,
    },
    picture: {
      paddingTop: 16,
    },
    // Tall enough for a finger, without pushing the lines apart.
    open: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 4,
      marginBottom: -12,
    },
    openWords: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
    },
    openedWords: {
      color: design.mutedForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
