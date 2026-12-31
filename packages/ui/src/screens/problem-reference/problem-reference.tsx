import {
  Pressable,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Icon } from '../../icons/icon/icon'
import { Text } from '../../words-and-labels/text/text'
import { type ProblemWords, useProblemWords } from '../problem-screen/words'
import { useCopyReference } from './parts'

interface ProblemReferenceProps {
  // What support needs to find this problem. Without it, nothing is shown.
  reference?: string | undefined
  // A phone has no clipboard without a package, so the app copies.
  onCopy?: ((reference: string) => void | Promise<void>) | undefined
  words?: Partial<ProblemWords> | undefined
  style?: StyleProp<ViewStyle>
}

// "Reference 7F3-K2". A press copies it.
export function ProblemReference({
  reference,
  ...settings
}: ProblemReferenceProps) {
  if (reference == null) {
    return null
  }

  return <ReferenceRow reference={reference} {...settings} />
}

interface ReferenceRowProps extends Omit<ProblemReferenceProps, 'reference'> {
  reference: string
}

const ICON_SIDE = 18

function ReferenceRow({
  reference,
  onCopy,
  words: passedWords,
  style,
}: ReferenceRowProps) {
  const appWords = useProblemWords()
  const words = { ...appWords, ...passedWords }
  const design = useDesign()
  const styles = useStyles(createStyles)
  const { isCopied, copyReference } = useCopyReference({
    reference,
    copiedWords: words.copied,
    onCopy,
  })

  let iconName: 'copy' | 'check' = 'copy'
  let shownReference = `${words.reference} ${reference}`

  if (isCopied) {
    iconName = 'check'
    shownReference = words.copied
  }

  return (
    <Pressable
      accessibilityHint={words.copyReference}
      accessibilityLabel={shownReference}
      accessibilityRole="button"
      style={[styles.reference, style]}
      onPress={copyReference}
    >
      <Text style={styles.referenceWords}>{shownReference}</Text>
      <Icon
        color={design.mutedForeground}
        height={ICON_SIDE}
        name={iconName}
        width={ICON_SIDE}
      />
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    reference: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'center',
      gap: 8,
    },
    referenceWords: {
      color: design.mutedForeground,
      fontSize: 15,
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
