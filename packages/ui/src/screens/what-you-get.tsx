import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { CheckIcon } from '../icons/single/check-glyph'
import { Text } from '../words-and-labels/text/text'

interface WhatYouGetProps {
  // What people get, one short line each.
  benefits: readonly string[]
  // Moves the lines closer on a low phone.
  compact?: boolean
  style?: StyleProp<ViewStyle>
}

// The short list of what paying brings.
export function WhatYouGet({
  benefits,
  compact = false,
  style,
}: WhatYouGetProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  if (benefits.length == 0) {
    return null
  }

  return (
    <View style={[styles.benefits, compact && styles.shortBenefits, style]}>
      {benefits.map(function showBenefit(benefit) {
        return (
          <View key={benefit} style={styles.benefit}>
            <View style={styles.benefitSign}>
              <CheckIcon color={design.foreground} height={18} width={18} />
            </View>
            <Text style={styles.benefitWords}>{benefit}</Text>
          </View>
        )
      })}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    benefits: {
      gap: 10,
    },
    shortBenefits: {
      gap: 4,
    },
    benefit: {
      flexDirection: 'row',
      gap: 12,
    },
    // As high as the first line of words, so the check stands beside it.
    benefitSign: {
      height: 22,
      justifyContent: 'center',
    },
    benefitWords: {
      flex: 1,
      color: design.foreground,
      fontSize: 16,
      lineHeight: 22,
    },
  })

  return styles
}

prepareStyles(createStyles)
