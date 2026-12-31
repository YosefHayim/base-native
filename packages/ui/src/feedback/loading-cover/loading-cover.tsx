import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  CoverArrival,
  LoadingCoverBox,
  type LoadingCoverProps,
} from './loading-cover-parts'
import { Spinner } from './spinner'

export function LoadingCover(settings: LoadingCoverProps) {
  const styles = useStyles(createStyles)

  return (
    <LoadingCoverBox
      {...settings}
      coverStyle={styles.cover}
      coveredOpacity={COVERED_OPACITY}
      plate={
        <CoverArrival style={styles.plate}>
          <View aria-hidden={true}>
            <Spinner entrance="none" />
          </View>
          <Text numberOfLines={2} style={styles.label}>
            {settings.label}
          </Text>
        </CoverArrival>
      }
    />
  )
}

const COVERED_OPACITY = 0.35

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    cover: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    plate: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: design.actionGap + 2,
      maxWidth: '100%',
      minHeight: design.controlHeightLarge,
      paddingHorizontal: design.buttonPaddingHorizontal,
      paddingVertical: design.actionGap,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
    },
    label: {
      color: design.foreground,
      flexShrink: 1,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
