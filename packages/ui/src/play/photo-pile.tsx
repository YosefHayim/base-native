import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { neverScrolls, scrollsUpAndDown } from '../device/web-touches'
import { type PhotoPileProps, PhotoPileStage } from './photo-pile-parts'

export type { PhotoPileSize } from './photo-pile-parts'
export type { PhotoPileItem } from './photo-pile-print'

export function PhotoPile(settings: PhotoPileProps) {
  const styles = useStyles(createStyles)

  return (
    <PhotoPileStage
      {...settings}
      backdropStyle={styles.backdrop}
      captionStyle={styles.caption}
      descriptionStyle={styles.description}
      outsideStyle={styles.outside}
      stageStyle={styles.stage}
      stageWhileOpenStyle={styles.stageWhileOpen}
      titleStyle={styles.title}
    />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      alignSelf: 'stretch',
      gap: design.captionGap,
    },
    stage: {
      userSelect: 'none',
      ...scrollsUpAndDown,
    },
    stageWhileOpen: neverScrolls,
    // Behind the photos. A press on it folds the pile.
    backdrop: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      cursor: 'auto',
    },
    caption: {
      alignItems: 'center',
      gap: 2,
    },
    title: {
      minHeight: 22,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    description: {
      minHeight: 18,
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
