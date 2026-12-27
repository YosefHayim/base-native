import { type ReactNode, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Icon } from './icon'
import type { IconName } from './icon-registry'
import { ScreenButton } from './screen-button'
import { ScreenFrame, type ScreenInsets } from './screen-frame'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

export interface WhatsNewChange {
  title: string
  line: string
  sign: IconName
  // The new part itself, working, so people try it before they leave.
  picture?: ReactNode
  // Goes to the place where the change lives.
  onTry?: () => void
}

export interface WhatsNewWords {
  close: string
  title: string
  version: string
  open: string
  opened: string
  done: string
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

const DEFAULT_WORDS: WhatsNewWords = {
  close: 'Close',
  title: "What's new",
  version: 'Version {version}',
  open: 'Show me',
  opened: 'Seen',
  done: 'Continue',
}

export function WhatsNewScreen({
  version,
  changes,
  onDone,
  words: ownWords,
  picture,
  insets,
  style,
  onBack,
}: WhatsNewScreenProps) {
  const words = { ...DEFAULT_WORDS, ...ownWords }
  const looks = useLooks(describeLooks)

  return (
    <ScreenFrame
      backLabel={words.close}
      backSign="close"
      footer={<ScreenButton label={words.done} onPress={onDone} />}
      insets={insets}
      line={words.version.replace('{version}', version)}
      picture={picture}
      style={style}
      title={words.title}
      onBack={onBack}
    >
      <View style={looks.changes}>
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
  const theme = useTheme()
  const looks = useLooks(describeLooks)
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
    <View style={looks.change}>
      <View style={looks.sign}>
        <Icon
          color={theme.foreground}
          height={24}
          name={change.sign}
          width={24}
        />
      </View>

      <View style={[looks.inside, isFirst == false && looks.hairline]}>
        <Text accessibilityRole="header" style={looks.title}>
          {change.title}
        </Text>
        <Text style={looks.line}>{change.line}</Text>

        {change.picture != null && (
          <View style={looks.picture}>{change.picture}</View>
        )}

        {change.onTry != null && (
          <Pressable
            accessibilityLabel={`${openLabel}: ${change.title}`}
            accessibilityRole="button"
            style={looks.open}
            onPress={openChange}
          >
            <Text style={[looks.openWords, isOpened && looks.openedWords]}>
              {openLabel}
            </Text>
            {isOpened && (
              <Icon
                color={theme.mutedForeground}
                height={16}
                name="check"
                width={16}
              />
            )}
          </Pressable>
        )}
      </View>
    </View>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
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
      borderColor: theme.border,
    },
    title: {
      color: theme.foreground,
      fontSize: 17,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 24,
    },
    line: {
      paddingTop: 2,
      color: theme.mutedForeground,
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
      color: theme.foreground,
      fontSize: 15,
      fontWeight: '600',
    },
    openedWords: {
      color: theme.mutedForeground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
