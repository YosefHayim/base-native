import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { CopyButton } from '../buttons/copy-button/copy-button'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text/text'
import { type InviteWords, useInviteWords } from './invite-screen/words'

interface InviteLinkProps {
  link: string
  code?: string | undefined
  // React Native has no clipboard of its own, so on a phone the app copies here.
  onCopy?: ((text: string) => void | Promise<void>) | undefined
  words?: Partial<InviteWords> | undefined
  style?: StyleProp<ViewStyle>
}

// The link to send and, if there is one, the code to say aloud.
export function InviteLink({
  link,
  code,
  onCopy,
  words: passedWords,
  style,
}: InviteLinkProps) {
  const words = useInviteWords(passedWords)

  return (
    <View style={style}>
      <CopyLine
        copiedLabel={words.copied}
        copyLabel={words.copyLink}
        label={words.link}
        text={link}
        onCopy={onCopy}
      />

      {code != null && (
        <CopyLine
          copiedLabel={words.copied}
          copyLabel={words.copyCode}
          isLarge
          label={words.code}
          text={code}
          onCopy={onCopy}
        />
      )}
    </View>
  )
}

interface CopyLineProps {
  label: string
  text: string
  // For a code, which people read aloud.
  isLarge?: boolean
  copyLabel: string
  copiedLabel: string
  onCopy: ((text: string) => void | Promise<void>) | undefined
  style?: StyleProp<ViewStyle>
}

function CopyLine({
  label,
  text,
  isLarge = false,
  copyLabel,
  copiedLabel,
  onCopy,
  style,
}: CopyLineProps) {
  const styles = useStyles(createStyles)

  function giveToApp(copiedText: string) {
    return onCopy?.(copiedText)
  }

  return (
    <View style={[styles.copyLine, style]}>
      <View style={styles.copyWords}>
        <Text style={styles.copyLabel}>{label}</Text>
        <Text
          numberOfLines={1}
          selectable
          style={[styles.link, isLarge && styles.code]}
        >
          {text}
        </Text>
      </View>

      <CopyButton
        words={{ copied: copiedLabel }}
        entrance="none"
        label={copyLabel}
        size="lg"
        text={text}
        variant="icon"
        onCopy={giveToApp}
      />
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    copyLine: {
      minHeight: 72,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    copyWords: {
      flex: 1,
      gap: 2,
    },
    copyLabel: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
    link: {
      color: design.foreground,
      fontSize: 17,
      fontWeight: '500',
      lineHeight: 24,
    },
    code: {
      fontSize: 30,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: 2,
      lineHeight: 38,
    },
  })

  return styles
}

prepareStyles(createStyles)
