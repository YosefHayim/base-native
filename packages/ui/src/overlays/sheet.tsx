import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  SheetDragArea,
  SheetFooterArea,
  SheetHeading,
  SheetOpener,
  type SheetPartProps,
  type SheetTriggerProps,
  type SheetWordsProps,
} from './sheet-parts'

export { SheetBody } from './sheet-body'
export { SheetClose, SheetContent, SheetOverlay } from './sheet-content'
export { Sheet } from './sheet-parts'

export function SheetTrigger({ style, ...settings }: SheetTriggerProps) {
  const styles = useStyles(createStyles)

  return <SheetOpener {...settings} style={[styles.trigger, style]} />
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

  return <Text style={[styles.description, style]}>{children}</Text>
}

const TITLE_LINE_HEIGHT = 24
// A long title never pushes the fields away. A screen reader still says it all.
const MOST_TITLE_LINES = 2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    trigger: {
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
  })

  return styles
}

prepareStyles(createStyles)
