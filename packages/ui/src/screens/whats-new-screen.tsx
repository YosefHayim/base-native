import { type ReactNode, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import type { IconName } from '../icons/icon-registry'
import { CheckIcon } from '../icons/single/check-glyph'
import { Text } from '../words-and-labels/text'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import type { ScreenInsets } from './screen-insets'

export interface WhatsNewChange {
  title: string
  line: string
  sign: IconName
  // The new part itself, working, so people try it before they leave.
  picture?: ReactNode
  // Goes to the place where the change lives.
  onTry?: () => void
}

export interface WhatsNewWords extends Pick<SharedWords, 'close'> {
  title: string
  version: string
  open: string
  opened: string
  goOn: string
}

interface WhatsNewScreenProps {
  version: string
  changes: readonly WhatsNewChange[]
  onDone: () => void
  words?: Partial<WhatsNewWords>
  picture?: ReactNode
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  onBack?: (() => void) | undefined
}

interface ChangeProps {
  change: WhatsNewChange
  isFirst: boolean
  words: WhatsNewWords
}

const englishWords = {
  title: "What's new",
  version: 'Version {version}',
  open: 'Show me',
  opened: 'Seen',
  goOn: 'Continue',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    whatsNewScreen: WhatsNewWords
  }
}

export function WhatsNewScreen({
  version,
  changes,
  onDone,
  words: passedWords,
  picture,
  insets,
  style,
  onBack,
}: WhatsNewScreenProps) {
  const words = useWords('whatsNewScreen', englishWords, passedWords)
  const styles = useStyles(createStyles)

  return (
    <ScreenFrame
      words={{ back: words.close }}
      backSign="close"
      footer={<ScreenButton label={words.goOn} onPress={onDone} />}
      insets={insets}
      line={words.version.replace('{version}', version)}
      picture={picture}
      style={style}
      title={words.title}
      onBack={onBack}
    >
      <View style={styles.changes}>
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
    </ScreenFrame>
  )
}

function Change({ change, isFirst, words }: ChangeProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const [isOpened, setIsOpened] = useState(false)

  let openLabel = words.open

  if (isOpened) {
    openLabel = words.opened
  }

  function openChange() {
    setIsOpened(true)
    change.onTry?.()
  }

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
            accessibilityLabel={`${openLabel}: ${change.title}`}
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
