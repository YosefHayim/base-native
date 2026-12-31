import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { CloseIcon } from '../icons/single/close-glyph'
import { Text } from '../words-and-labels/text'
import { SheetBodyArea, type SheetBodyProps } from './sheet-body'
import {
  type SheetCloseProps,
  SheetCloser,
  type SheetContentProps,
  SheetDimArea,
  type SheetOverlayProps,
  SheetWindow,
} from './sheet-content'
import {
  SheetDragArea,
  SheetFooterArea,
  SheetHeading,
  SheetOpener,
  type SheetPartProps,
  type SheetTriggerProps,
  type SheetWordsProps,
} from './sheet-parts'
import { giveWayFirst, WindowWords } from './window-words'

export { Sheet } from './sheet-parts'

export function SheetTrigger({ style, ...settings }: SheetTriggerProps) {
  const styles = useStyles(createStyles)

  return <SheetOpener {...settings} style={[styles.trigger, style]} />
}

export function SheetContent(settings: SheetContentProps) {
  const styles = useStyles(createStyles)

  const sideStyles = {
    top: styles.topCard,
    bottom: styles.bottomCard,
    left: styles.leftCard,
    right: styles.rightCard,
  }

  return (
    <SheetWindow
      {...settings}
      overlay={<SheetOverlay />}
      CloseButton={SheetClose}
      cardStyle={styles.card}
      sideStyles={sideStyles}
      narrowSideStyle={styles.narrowSide}
      handleRowStyle={styles.handleRow}
      handleRoom={HANDLE_ROOM}
      closeCornerStyle={styles.closeCorner}
    />
  )
}

export function SheetClose({ style, ...settings }: SheetCloseProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <SheetCloser
      {...settings}
      crossIcon={
        <CloseIcon color={design.secondaryForeground} width={CROSS_WIDTH} />
      }
      wordsStyle={styles.closeWords}
      crossStyle={styles.cross}
      crossPressedStyle={styles.crossPressed}
      ownStyle={style}
    />
  )
}

export function SheetOverlay({ style }: SheetOverlayProps) {
  const styles = useStyles(createStyles)

  return <SheetDimArea style={[styles.overlay, style]} />
}

export function SheetHeader({ children, style }: SheetPartProps) {
  const styles = useStyles(createStyles)

  return (
    <SheetDragArea
      style={styles.header}
      besideCrossStyle={styles.headerBesideCross}
      ownStyle={style}
    >
      {children}
    </SheetDragArea>
  )
}

export function SheetTitle({ children, style }: SheetWordsProps) {
  const styles = useStyles(createStyles)

  return (
    <SheetHeading mostLines={MOST_TITLE_LINES} style={[styles.title, style]}>
      {children}
    </SheetHeading>
  )
}

export function SheetDescription({ children, style }: SheetWordsProps) {
  const styles = useStyles(createStyles)

  return (
    <WindowWords>
      <Text style={[styles.description, style]}>{children}</Text>
    </WindowWords>
  )
}

// The part between the header and the footer. It takes the room that is left.
export function SheetBody({ style, ...settings }: SheetBodyProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <SheetBodyArea
      {...settings}
      style={styles.body}
      contentStyle={styles.scrolledContent}
      endRoom={design.dialogGap}
      ownStyle={style}
    />
  )
}

export function SheetFooter({ children, style }: SheetPartProps) {
  const styles = useStyles(createStyles)

  return (
    <SheetFooterArea
      style={styles.footer}
      underBodyStyle={styles.footerUnderBody}
      ownStyle={style}
    >
      {children}
    </SheetFooterArea>
  )
}

// The room above the content of a bottom sheet, where the handle stands.
const HANDLE_ROOM = 32
const CROSS_WIDTH = 16
const TITLE_LINE_HEIGHT = 24
// A long title never pushes the fields away. A screen reader still says it all.
const MOST_TITLE_LINES = 2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    trigger: {
      justifyContent: 'center',
      minHeight: design.controlHeight,
    },
    overlay: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.scrim,
    },
    card: {
      position: 'absolute',
      gap: design.dialogGap,
      overflow: 'hidden',
      paddingHorizontal: design.dialogPadding,
      borderColor: design.border,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: design.sheetShadow,
    },
    topCard: {
      top: 0,
      start: 0,
      end: 0,
      maxWidth: 560,
      marginHorizontal: 'auto',
      borderBottomWidth: 1,
      borderStartWidth: 1,
      borderEndWidth: 1,
      borderBottomStartRadius: design.radiusExtraLarge,
      borderBottomEndRadius: design.radiusExtraLarge,
    },
    bottomCard: {
      start: 0,
      end: 0,
      bottom: 0,
      maxWidth: 560,
      marginHorizontal: 'auto',
      borderTopWidth: 1,
      borderStartWidth: 1,
      borderEndWidth: 1,
      borderTopStartRadius: design.radiusExtraLarge,
      borderTopEndRadius: design.radiusExtraLarge,
    },
    leftCard: {
      top: 0,
      bottom: 0,
      start: 0,
      width: '75%',
      maxWidth: 384,
      borderEndWidth: 1,
    },
    rightCard: {
      top: 0,
      bottom: 0,
      end: 0,
      width: '75%',
      maxWidth: 384,
      borderStartWidth: 1,
    },
    // A left or right sheet with size="sm".
    narrowSide: {
      width: '60%',
      maxWidth: 280,
    },
    handleRow: {
      position: 'absolute',
      top: 2,
      start: 0,
      end: 0,
      height: design.controlHeightExtraSmall,
      alignItems: 'center',
      justifyContent: 'center',
    },
    closeCorner: {
      position: 'absolute',
      end: design.dialogPadding,
    },
    cross: {
      alignItems: 'center',
      justifyContent: 'center',
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    crossPressed: {
      backgroundColor: design.secondaryPressed,
    },
    // A SheetClose with words of your own.
    closeWords: {
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: design.controlHeight,
    },
    // As wide as the sheet, so it can be dragged at its sides too.
    header: {
      gap: design.captionGap,
      marginHorizontal: -design.dialogPadding,
      paddingHorizontal: design.dialogPadding,
    },
    // The first line of the title stands at the height of the cross.
    headerBesideCross: {
      minHeight: design.controlHeightSmall,
      paddingTop: (design.controlHeightSmall - TITLE_LINE_HEIGHT) / 2,
      paddingEnd:
        design.dialogPadding + design.controlHeightSmall + design.dialogGap,
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      lineHeight: TITLE_LINE_HEIGHT,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 21,
    },
    // As wide as the sheet, so a list runs from edge to edge.
    body: {
      ...giveWayFirst,
      flexGrow: 1,
      marginHorizontal: -design.dialogPadding,
    },
    scrolledContent: {
      paddingHorizontal: design.dialogPadding,
    },
    footer: {
      gap: design.actionGap,
      marginTop: 'auto',
    },
    footerUnderBody: {
      marginTop: -design.dialogGap,
      marginHorizontal: -design.dialogPadding,
      paddingTop: design.dialogGap,
      paddingHorizontal: design.dialogPadding,
      borderTopWidth: 1,
      borderTopColor: design.border,
      backgroundColor: design.background,
    },
  })

  return styles
}

prepareStyles(createStyles)
