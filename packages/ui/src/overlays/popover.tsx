import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { FloatingPanel } from './floating-panel'
import {
  PANEL_GAP,
  type PanelAlign,
  type PanelSide,
} from './floating-panel-rules'

interface PopoverShared {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  // The panel stands at the anchor, and without one at the trigger.
  anchorRef: RefObject<ViewInstance | null>
  triggerRef: RefObject<ViewInstance | null>
  // A screen reader calls the panel like its title, and without one like the
  // button that opened it.
  titleId: string
  triggerId: string
  hasTitle: boolean
  tellHasTitle: (hasTitle: boolean) => void
}

interface PopoverProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface PopoverTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface PopoverAnchorProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface PopoverContentProps {
  children: ReactNode
  align?: PanelAlign
  // What a screen reader calls the panel. Without it, its title or its button.
  label?: string
  side?: PanelSide
  sideOffset?: number
  style?: StyleProp<ViewStyle>
}

interface PopoverHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface PopoverTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface PopoverDescriptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function Popover({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  style,
  entrance,
}: PopoverProps) {
  const styles = useStyles(createStyles)
  const anchorRef = useRef<ViewInstance | null>(null)
  const triggerRef = useRef<ViewInstance | null>(null)
  const titleId = useId()
  const triggerId = useId()
  const [hasTitle, setHasTitle] = useState(false)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  return (
    <Entrance preset={entrance}>
      <SharedPopover
        value={{
          isOpen,
          changeOpen,
          anchorRef,
          triggerRef,
          titleId,
          triggerId,
          hasTitle,
          tellHasTitle: setHasTitle,
        }}
      >
        <View style={[styles.root, style]}>{children}</View>
      </SharedPopover>
    </Entrance>
  )
}

export function PopoverTrigger({
  children,
  label,
  style,
}: PopoverTriggerProps) {
  const styles = useStyles(createStyles)
  const { isOpen, changeOpen, triggerRef, triggerId } = usePopover()

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-expanded={isOpen}
      aria-haspopup={pickDialogPopup()}
      nativeID={triggerId}
      onPress={function togglePopover() {
        changeOpen(isOpen == false)
      }}
      ref={triggerRef}
      style={[styles.trigger, style]}
    >
      {children}
    </Pressable>
  )
}

function pickDialogPopup() {
  if (Platform.OS == 'web') {
    return 'dialog'
  }

  return undefined
}

export function PopoverAnchor({ children, style }: PopoverAnchorProps) {
  const { anchorRef } = usePopover()

  return (
    <View collapsable={false} ref={anchorRef} style={style}>
      {children}
    </View>
  )
}

export function PopoverContent({
  children,
  align = 'center',
  label,
  side = 'bottom',
  sideOffset = PANEL_GAP,
  style,
}: PopoverContentProps) {
  const styles = useStyles(createStyles)
  const { isOpen, changeOpen, anchorRef, triggerRef, ...popover } = usePopover()

  function findNameId() {
    if (label != null) {
      return undefined
    }

    if (popover.hasTitle) {
      return popover.titleId
    }

    return popover.triggerId
  }

  return (
    <FloatingPanel
      align={align}
      anchorRef={anchorRef}
      gap={sideOffset}
      isOpen={isOpen}
      keys="dialog"
      label={label}
      labelledBy={findNameId()}
      onClose={function closePopover() {
        changeOpen(false)
      }}
      openerRef={triggerRef}
      side={side}
      style={[styles.card, style]}
    >
      {children}
    </FloatingPanel>
  )
}

export function PopoverHeader({ children, style }: PopoverHeaderProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.header, style]}>{children}</View>
}

export function PopoverTitle({ children, style }: PopoverTitleProps) {
  const styles = useStyles(createStyles)
  const { titleId, tellHasTitle } = usePopover()

  useLayoutEffect(
    function tellPanel() {
      tellHasTitle(true)

      return function forgetTitle() {
        tellHasTitle(false)
      }
    },
    [tellHasTitle],
  )

  return (
    <Text nativeID={titleId} style={[styles.title, style]}>
      {children}
    </Text>
  )
}

export function PopoverDescription({
  children,
  style,
}: PopoverDescriptionProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.description, style]}>{children}</Text>
}

const POPOVER_CARD_WIDTH = 288

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      alignItems: 'flex-start',
      alignSelf: 'flex-start',
    },
    trigger: {
      alignSelf: 'flex-start',
    },
    card: {
      padding: design.dialogGap,
      width: POPOVER_CARD_WIDTH,
    },
    header: {
      flexDirection: 'column',
      gap: design.captionGap,
    },
    title: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

function usePopover(): PopoverShared {
  const popover = useContext(SharedPopover)

  if (popover == null) {
    throw new Error('Popover parts must sit inside Popover')
  }

  return popover
}

const SharedPopover = createContext<PopoverShared | null>(null)

prepareStyles(createStyles)
