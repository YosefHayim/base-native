import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { GripIcon } from '../icons/single/grip-glyph'
import {
  ResizableGroupBox,
  type ResizableHandleProps,
  ResizablePanelBox,
  type ResizablePanelGroupProps,
  type ResizablePanelProps,
  ResizableSplitter,
} from './resizable-parts'

export function ResizablePanelGroup(settings: ResizablePanelGroupProps) {
  const styles = useStyles(createStyles)

  return (
    <ResizableGroupBox
      {...settings}
      panelType={ResizablePanel}
      handleType={ResizableHandle}
      handleThickness={HANDLE_THICKNESS}
      rootStyle={styles.group}
      fillStyle={styles.fill}
      acrossStyle={styles.groupAcross}
      downStyle={styles.groupDown}
    />
  )
}

export function ResizablePanel(settings: ResizablePanelProps) {
  const styles = useStyles(createStyles)

  return <ResizablePanelBox {...settings} panelStyle={styles.panel} />
}

// The line between two panels, with a grip on it when withHandle is set.
export function ResizableHandle(settings: ResizableHandleProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <ResizableSplitter
      {...settings}
      gripIcon={<GripIcon width={GRIP_ICON_SIZE} />}
      grabReach={GRAB_REACH}
      hitSlop={design.buttonPaddingHorizontal}
      lineStyle={styles.handle}
      acrossStyle={styles.handleAcross}
      downStyle={styles.handleDown}
      gripStyle={styles.gripPlate}
      gripTurnedStyle={styles.gripTurned}
    />
  )
}

const HANDLE_THICKNESS = 1
// How far to each side of the thin line a pointer can still grab it.
const GRAB_REACH = 8
const GRIP_ICON_SIZE = 16

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    group: {
      width: '100%',
      overflow: 'hidden',
    },
    fill: {
      width: '100%',
      flexGrow: 1,
      flexShrink: 1,
      minHeight: 0,
    },
    groupAcross: {
      flexDirection: 'row',
    },
    groupDown: {
      flexDirection: 'column',
    },
    panel: {
      minWidth: 0,
      minHeight: 0,
      overflow: 'hidden',
    },
    handle: {
      zIndex: 1,
      flexGrow: 0,
      flexShrink: 0,
      backgroundColor: design.border,
      // The mark of the keyboard makes the thin line one wide line.
      outlineOffset: 0,
    },
    handleAcross: {
      width: HANDLE_THICKNESS,
    },
    handleDown: {
      height: HANDLE_THICKNESS,
    },
    gripPlate: {
      width: design.switchThumb,
      height: design.controlHeightExtraSmall,
      borderRadius: design.radiusMedium,
      backgroundColor: design.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    gripTurned: {
      transform: [{ rotate: '90deg' }],
    },
  })

  return styles
}

prepareStyles(createStyles)
