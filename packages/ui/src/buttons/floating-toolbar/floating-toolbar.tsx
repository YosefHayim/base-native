import { StyleSheet, View } from 'react-native'
import { drawInsideRing } from '../design/inside-ring'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  FloatingToolbarBox,
  FloatingToolbarMore,
  type FloatingToolbarProps,
  FloatingToolbarRow,
  FloatingToolbarUnfold,
} from './floating-toolbar-parts'
import {
  DIVIDER_ROOM,
  MORE_PADDING,
  PILL_HEIGHT,
  PILL_PADDING,
  TOOL_SIDE,
} from './floating-toolbar-places'
import { readToolbarRadius } from './floating-toolbar-tool'

export {
  type FloatingToolGroup,
  useToolbarFold,
} from './floating-toolbar-parts'
export type { FloatingTool } from './floating-toolbar-tool'

export function FloatingToolbar(settings: FloatingToolbarProps) {
  const styles = useStyles(createStyles)
  const isAtTop = settings.side == 'top'

  return (
    <FloatingToolbarBox
      {...settings}
      frameStyle={[styles.frame, styles.atBottom, isAtTop && styles.atTop]}
      roomStyle={styles.room}
      pillStyle={styles.pill}
      windowStyle={styles.window}
    >
      <FloatingToolbarRow
        style={[styles.row, isAtTop && styles.rowAtTop]}
        markerStyle={styles.marker}
        dividerStyle={styles.divider}
      />
      <FloatingToolbarMore style={[styles.more, isAtTop && styles.moreAtTop]} />
      <FloatingToolbarUnfold style={styles.unfold} />
      <View style={styles.rim} />
    </FloatingToolbarBox>
  )
}

const EDGE_DISTANCE = 16

function createStyles(design: Design) {
  const radius = readToolbarRadius(design)

  const styles = StyleSheet.create({
    frame: {
      position: 'absolute',
      start: 0,
      end: 0,
      paddingHorizontal: EDGE_DISTANCE,
    },
    atBottom: {
      bottom: EDGE_DISTANCE,
    },
    atTop: {
      top: EDGE_DISTANCE,
      bottom: 'auto',
    },
    room: {
      alignSelf: 'stretch',
      alignItems: 'center',
    },
    pill: {
      borderRadius: radius,
      borderCurve: 'continuous',
      boxShadow: design.panelShadow,
    },
    window: {
      ...StyleSheet.absoluteFill,
      overflow: 'hidden',
      borderRadius: radius,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    // On a dark screen a shadow can't be seen, so the edge holds the shape.
    rim: {
      ...StyleSheet.absoluteFill,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: radius,
      borderCurve: 'continuous',
      pointerEvents: 'none',
    },
    row: {
      position: 'absolute',
      bottom: 0,
      height: PILL_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      padding: PILL_PADDING,
    },
    rowAtTop: {
      top: 0,
      bottom: 'auto',
    },
    marker: {
      borderRadius: radius - PILL_PADDING,
      backgroundColor: design.primary,
    },
    divider: {
      width: 1,
      height: TOOL_SIDE / 2,
      marginHorizontal: (DIVIDER_ROOM - 1) / 2,
      backgroundColor: design.border,
    },
    more: {
      position: 'absolute',
      bottom: PILL_HEIGHT,
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: MORE_PADDING,
      paddingTop: MORE_PADDING,
    },
    moreAtTop: {
      top: PILL_HEIGHT,
      bottom: 'auto',
      paddingTop: 0,
      paddingBottom: MORE_PADDING,
    },
    unfold: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius,
      borderCurve: 'continuous',
      ...drawInsideRing(radius),
    },
  })

  return styles
}

prepareStyles(createStyles)
