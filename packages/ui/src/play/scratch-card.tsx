import { StyleSheet } from 'react-native'

import { Button } from '../buttons/button'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { neverScrolls } from '../device/web-touches'
import { FOIL_SIZE } from './scratch-card-grid'
import {
  ScratchCardContent,
  ScratchCardCover,
  type ScratchCardProps,
  ScratchCardRoot,
  useRevealButton,
} from './scratch-card-parts'

export type { ScratchCardVariant } from './scratch-card-foil'
export type { ScratchPoint } from './scratch-card-grid'

export function ScratchCard({ children, ...settings }: ScratchCardProps) {
  const styles = useStyles(createStyles)

  return (
    <ScratchCardRoot {...settings} frameStyle={styles.frame}>
      <ScratchCardContent cardStyle={styles.card} style={styles.content}>
        {children}
      </ScratchCardContent>

      <ScratchCardCover
        foilStyle={styles.foil}
        goneStyle={styles.coverGone}
        padStyle={styles.pad}
        style={styles.cover}
      >
        <RevealButton />
      </ScratchCardCover>
    </ScratchCardRoot>
  )
}

function RevealButton() {
  const styles = useStyles(createStyles)
  const { label, press } = useRevealButton()

  return (
    <Button
      entrance="none"
      label={label}
      onPress={press}
      size="xs"
      style={styles.button}
      variant="outline"
    />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      minHeight: 160,
    },
    card: {
      flexGrow: 1,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: design.dialogPadding,
      borderRadius: design.radiusExtraLarge,
    },
    cover: {
      ...StyleSheet.absoluteFill,
    },
    coverGone: {
      pointerEvents: 'none',
    },
    pad: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      ...neverScrolls,
      userSelect: 'none',
    },
    foil: {
      width: FOIL_SIZE.width,
      height: FOIL_SIZE.height,
      minWidth: '100%',
      minHeight: '100%',
      flexShrink: 0,
      pointerEvents: 'none',
    },
    button: {
      position: 'absolute',
      end: 12,
      bottom: 12,
    },
  })

  return styles
}

prepareStyles(createStyles)
