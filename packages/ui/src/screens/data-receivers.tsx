import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Icon, type IconName } from '../icons/icon/icon'
import { Text } from '../words-and-labels/text/text'
import {
  type PrivacyChoicesWords,
  usePrivacyChoicesWords,
} from './privacy-choices-screen/words'

interface DataReceiversProps {
  // The companies that get something. With none, it says so.
  receivers: readonly string[]
  words?: Partial<PrivacyChoicesWords> | undefined
  style?: StyleProp<ViewStyle>
}

// Changes with every switch, so people see what a yes does before they save it.
export function DataReceivers({
  receivers,
  words: passedWords,
  style,
}: DataReceiversProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = usePrivacyChoicesWords(passedWords)
  let line = words.sharedWithNobody
  let sign: IconName = 'lock'

  if (receivers.length > 0) {
    line = words.sharedWith.replace('{companies}', receivers.join(', '))
    sign = 'share'
  }

  return (
    <View accessibilityLiveRegion="polite" style={[styles.receivers, style]}>
      <Icon color={design.mutedForeground} height={18} name={sign} width={18} />
      <Text style={styles.receiversWords}>{line}</Text>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    receivers: {
      minHeight: 20,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    receiversWords: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
  })

  return styles
}

prepareStyles(createStyles)
