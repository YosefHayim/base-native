import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import { NAME_HEIGHT, NAME_WIDTH } from './thumb-menu-arc'
import {
  ThumbMenuBox,
  ThumbMenuFan,
  ThumbMenuKeyButton,
  ThumbMenuList,
  ThumbMenuOpen,
  type ThumbMenuProps,
} from './thumb-menu-parts'

export type { ThumbMenuAction } from './thumb-menu-disc'

export function ThumbMenu(settings: ThumbMenuProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <ThumbMenuBox
      {...settings}
      held={settings.children}
      heldStyle={styles.held}
    >
      <ThumbMenuKeyButton style={styles.button} shownStyle={styles.buttonShown}>
        <Text style={[styles.dots, { color: design.foreground }]}>•••</Text>
      </ThumbMenuKeyButton>

      <ThumbMenuOpen dimStyle={styles.dim} liftedStyle={styles.lifted}>
        <ThumbMenuList style={styles.floating} />
        <ThumbMenuFan
          middleStyle={styles.middle}
          middleSize={MIDDLE_SIZE}
          nameRowStyle={styles.nameRow}
          nameStyle={styles.name}
        />
      </ThumbMenuOpen>
    </ThumbMenuBox>
  )
}

const MIDDLE_SIZE = 14

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    held: {
      cursor: 'auto',
      userSelect: 'none',
    },
    // Seen only by someone who walks to it with a keyboard.
    button: {
      position: 'absolute',
      top: 6,
      end: 6,
      width: 32,
      height: 24,
      borderRadius: design.radiusMedium,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.background,
      opacity: 0,
      pointerEvents: 'none',
    },
    buttonShown: {
      opacity: 1,
      pointerEvents: 'auto',
      boxShadow: design.panelShadow,
    },
    dots: {
      fontSize: 11,
      letterSpacing: 1,
    },
    dim: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.scrim,
      cursor: 'auto',
    },
    lifted: {
      position: 'absolute',
      transform: [{ scale: 1.08 }],
      borderRadius: design.radiusLarge,
      boxShadow: design.dialogShadow,
      userSelect: 'none',
    },
    floating: {
      position: 'absolute',
    },
    middle: {
      position: 'absolute',
      width: MIDDLE_SIZE,
      height: MIDDLE_SIZE,
      borderRadius: MIDDLE_SIZE / 2,
      borderWidth: 2,
      borderColor: design.background,
      // A second ring, so the mark shows on light and dark pictures alike.
      boxShadow: `0 0 0 1.5px ${design.mutedForeground}`,
    },
    nameRow: {
      position: 'absolute',
      width: NAME_WIDTH,
      height: NAME_HEIGHT,
      alignItems: 'center',
    },
    name: {
      overflow: 'hidden',
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: design.foreground,
      color: design.background,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
