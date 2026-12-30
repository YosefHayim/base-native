import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import { DeleteHoldButton } from './delete-account-hold'
import { type HoldToDeleteProps, useHoldToDelete } from './hold-to-delete-parts'

// The button that has to be held, and above it why nothing was deleted.
export function HoldToDelete(settings: HoldToDeleteProps) {
  const styles = useStyles(createStyles)
  const hold = useHoldToDelete(settings)

  return (
    <View style={[styles.whole, settings.style]}>
      <View accessibilityLiveRegion="polite">
        {hold.problem != null && (
          <Text style={styles.problem}>{hold.problem}</Text>
        )}
      </View>

      <DeleteHoldButton {...hold.holdButton} />
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      gap: 12,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
