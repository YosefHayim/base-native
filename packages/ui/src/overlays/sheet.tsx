import { type ReactNode, useEffect, useLayoutEffect } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useToastRoom } from '../feedback/toast-window'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { WEB_DRAG_LOOK } from './sheet-content'
import { SharedSheetContext, useSheet, useSheetPanel } from './sheet-shared'

export { SheetBody } from './sheet-body'
export { SheetClose, SheetContent, SheetOverlay } from './sheet-content'

interface SheetProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SheetPartProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SheetTriggerProps extends SheetPartProps {
  label?: string
}

interface SheetWordsProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function Sheet({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  style,
  entrance,
}: SheetProps) {
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  const sheet = {
    isOpen,
    changeOpen,
    triggerEntrance: entrance,
    panelStyle: style,
  }

  return <SharedSheetContext value={sheet}>{children}</SharedSheetContext>
}

export function SheetTrigger({ children, label, style }: SheetTriggerProps) {
  const styles = useStyles(createStyles)
  const { changeOpen, isOpen, triggerEntrance } = useSheet()

  function openSheet() {
    changeOpen(true)
  }

  return (
    <Entrance preset={triggerEntrance}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        aria-expanded={isOpen}
        style={[styles.trigger, style]}
        onPress={openSheet}
      >
        {children}
      </Pressable>
    </Entrance>
  )
}

export function SheetHeader({ children, style }: SheetPartProps) {
  const styles = useStyles(createStyles)
  const { dragHandlers, hasCloseButton } = useSheetPanel()

  return (
    <View
      {...dragHandlers}
      style={[
        styles.header,
        hasCloseButton && styles.headerBesideCross,
        WEB_DRAG_LOOK,
        style,
      ]}
    >
      {children}
    </View>
  )
}

export function SheetFooter({ children, style }: SheetPartProps) {
  const styles = useStyles(createStyles)
  const { hasBody, tellHasFooter, tellFooterHeight } = useSheetPanel()
  // A toast stands above the footer, where it covers nothing.
  const toastRoom = useToastRoom()

  useLayoutEffect(
    function tellPanel() {
      tellHasFooter(true)

      return function forgetFooter() {
        tellHasFooter(false)
      }
    },
    [tellHasFooter],
  )

  function measureFooter(event: LayoutChangeEvent) {
    tellFooterHeight(event.nativeEvent.layout.height)
  }

  return (
    <>
      {toastRoom > 0 && <View style={{ height: toastRoom }} />}

      <View
        style={[styles.footer, hasBody && styles.footerUnderBody, style]}
        onLayout={measureFooter}
      >
        {children}
      </View>
    </>
  )
}

export function SheetTitle({ children, style }: SheetWordsProps) {
  const styles = useStyles(createStyles)
  const { nameSheet } = useSheetPanel()

  useEffect(
    function nameSheetAfterTitle() {
      if (typeof children != 'string') {
        return
      }

      nameSheet(children)

      return function forgetName() {
        nameSheet(null)
      }
    },
    [children, nameSheet],
  )

  return (
    <Text
      accessibilityRole="header"
      numberOfLines={MOST_TITLE_LINES}
      style={[styles.title, style]}
    >
      {children}
    </Text>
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
