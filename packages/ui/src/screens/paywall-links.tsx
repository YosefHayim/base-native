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
import { type PaywallWords, usePaywallWords } from './paywall-screen/words'

interface PaywallLinksProps {
  // A link without something to do is left out.
  onRestore?: (() => void) | undefined
  onTerms?: (() => void) | undefined
  onPrivacy?: (() => void) | undefined
  // Says that the purchase is being looked for.
  restoring?: boolean
  // Holds back the way to restore while something is on its way.
  disabled?: boolean
  words?: Partial<PaywallWords> | undefined
  style?: StyleProp<ViewStyle>
}

interface SmallLinkProps {
  label: string
  disabled: boolean
  onPress: () => void
}

// Restore, terms and privacy, which every store asks for.
export function PaywallLinks({
  onRestore,
  onTerms,
  onPrivacy,
  restoring = false,
  disabled = false,
  words: passedWords,
  style,
}: PaywallLinksProps) {
  const styles = useStyles(createStyles)
  const words = usePaywallWords(passedWords)

  if (onRestore == null && onTerms == null && onPrivacy == null) {
    return null
  }

  let restoreLabel = words.restore

  if (restoring) {
    restoreLabel = words.restoring
  }

  return (
    <View style={[styles.links, style]}>
      {onRestore != null && (
        <SmallLink
          disabled={disabled}
          label={restoreLabel}
          onPress={onRestore}
        />
      )}
      {onTerms != null && (
        <SmallLink disabled={false} label={words.terms} onPress={onTerms} />
      )}
      {onPrivacy != null && (
        <SmallLink disabled={false} label={words.privacy} onPress={onPrivacy} />
      )}
    </View>
  )
}

function SmallLink({ label, disabled, onPress }: SmallLinkProps) {
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={disabled}
      disabled={disabled}
      style={styles.link}
      onPress={onPress}
    >
      <Text style={styles.linkWords}>{label}</Text>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    links: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      columnGap: 20,
    },
    link: {
      minWidth: TOUCH_SIDE,
      minHeight: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    linkWords: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
