// How a sheet works. How it looks is in sheet.tsx.
import { type ReactNode, useEffect, useLayoutEffect } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useToastRoom } from '../../feedback/toast/window'
import { useControlledOpen } from '../../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { giveWay } from '../window-words'
import { WEB_DRAG_LOOK } from './content'
import { SharedSheetContext, useSheet, useSheetPanel } from './shared'

export interface SheetProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface SheetPartProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface SheetTriggerProps extends SheetPartProps {
  label?: string
}

export interface SheetWordsProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface SheetDragAreaProps {
  children: ReactNode
  style: StyleProp<ViewStyle>
  // Added while the cross stands beside this area.
  besideCrossStyle: StyleProp<ViewStyle>
  // The look the app gives, which wins over both.
  ownStyle: StyleProp<ViewStyle>
}

interface SheetFooterAreaProps {
  children: ReactNode
  style: StyleProp<ViewStyle>
  // Added when a body scrolls above the footer.
  underBodyStyle: StyleProp<ViewStyle>
  // The look the app gives, which wins over both.
  ownStyle: StyleProp<ViewStyle>
}

interface SheetHeadingProps extends SheetWordsProps {
  mostLines: number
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

export function SheetOpener({ children, label, style }: SheetTriggerProps) {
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
        style={style}
        onPress={openSheet}
      >
        {children}
      </Pressable>
    </Entrance>
  )
}

// The sheet can be dragged here as well as by its handle.
export function SheetDragArea({
  children,
  style,
  besideCrossStyle,
  ownStyle,
}: SheetDragAreaProps) {
  const { dragHandlers, hasCloseButton } = useSheetPanel()

  return (
    <View
      {...dragHandlers}
      style={[
        giveWay,
        style,
        hasCloseButton && besideCrossStyle,
        WEB_DRAG_LOOK,
        ownStyle,
      ]}
    >
      {children}
    </View>
  )
}

export function SheetFooterArea({
  children,
  style,
  underBodyStyle,
  ownStyle,
}: SheetFooterAreaProps) {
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
        style={[style, hasBody && underBodyStyle, ownStyle]}
        onLayout={measureFooter}
      >
        {children}
      </View>
    </>
  )
}

// The title, which also names the sheet for a screen reader.
export function SheetHeading({
  children,
  style,
  mostLines,
}: SheetHeadingProps) {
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
    <Text accessibilityRole="header" numberOfLines={mostLines} style={style}>
      {children}
    </Text>
  )
}
