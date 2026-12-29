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
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { WEB_DRAG_LOOK } from './sheet-content'
import { sharedSheet, useSheet, useSheetPanel } from './sheet-shared'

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

interface SheetPortalProps {
  children: ReactNode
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

  return <sharedSheet.Provider value={sheet}>{children}</sharedSheet.Provider>
}

export function SheetTrigger({ children, label, style }: SheetTriggerProps) {
  const looks = useLooks(describeLooks)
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
        style={[looks.trigger, style]}
        onPress={openSheet}
      >
        {children}
      </Pressable>
    </Entrance>
  )
}

export function SheetPortal({ children }: SheetPortalProps) {
  return children
}

export function SheetHeader({ children, style }: SheetPartProps) {
  const looks = useLooks(describeLooks)
  const { dragHandlers, hasCloseButton } = useSheetPanel()

  return (
    <View
      {...dragHandlers}
      style={[
        looks.header,
        hasCloseButton && looks.headerBesideCross,
        WEB_DRAG_LOOK,
        style,
      ]}
    >
      {children}
    </View>
  )
}

export function SheetFooter({ children, style }: SheetPartProps) {
  const looks = useLooks(describeLooks)
  const { hasBody, tellHasFooter, tellFooterHeight } = useSheetPanel()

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
    <View
      style={[looks.footer, hasBody && looks.footerUnderBody, style]}
      onLayout={measureFooter}
    >
      {children}
    </View>
  )
}

export function SheetTitle({ children, style }: SheetWordsProps) {
  const looks = useLooks(describeLooks)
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
      style={[looks.title, style]}
    >
      {children}
    </Text>
  )
}

export function SheetDescription({ children, style }: SheetWordsProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.description, style]}>{children}</Text>
}

const TITLE_LINE_HEIGHT = 24
// A long title never pushes the fields away. A screen reader still says it all.
const MOST_TITLE_LINES = 2

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)
