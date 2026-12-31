import { StyleSheet } from 'react-native'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { scrollsUpAndDown } from '../../device/web-touches'
import { Entrance } from '../../motion/entrance/entrance'
import { type PhotoGridProps, PhotoGridWindow } from './parts'
import type { PhotoGridPhoto } from './places'
import { PhotoGridToolbar } from './toolbar'

export type { PhotoGridPhoto } from './places'
export type { PhotoGridWords } from './words'

export function PhotoGrid<Photo extends PhotoGridPhoto>(
  settings: PhotoGridProps<Photo>,
) {
  const { height, style, entrance } = settings
  const styles = useStyles(createStyles)

  return (
    <Entrance
      preset={entrance}
      style={[styles.outside, height == null && styles.filling, style]}
    >
      <PhotoGridWindow
        {...settings}
        emptyStyle={styles.empty}
        scrollerStyle={styles.scroller}
        Toolbar={PhotoGridToolbar}
        unmeasuredStyle={styles.unmeasured}
        windowStyle={[
          styles.window,
          height == null && styles.filling,
          height != null && { height },
        ]}
      />
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    filling: {
      flex: 1,
    },
    window: {
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      // One finger still scrolls, and two fingers belong to the grid.
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    scroller: {
      flex: 1,
    },
    unmeasured: {
      opacity: 0,
    },
    empty: {
      position: 'absolute',
      top: '45%',
      width: '100%',
      color: design.mutedForeground,
      fontSize: 15,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
