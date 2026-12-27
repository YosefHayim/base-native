import {
  Children,
  createContext,
  type ReactNode,
  useContext,
  useState,
} from 'react'
import {
  type GestureResponderEvent,
  Modal,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { CheckMark } from './check-mark'
import { Entrance, type EntrancePreset } from './entrance'
import { GrowingPanel } from './growing-panel'
import { ChevronRightMark } from './marks'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { useControlledOpen } from './use-controlled-open'
import { usePanelWindow } from './use-panel-window'
import { useSelectionMotion } from './use-selection-motion'

type MenuVariant = 'default' | 'destructive'

type MenuChecked = boolean | 'indeterminate'

type OpenChange = (open: boolean) => void

interface PressPoint {
  pageX: number
  pageY: number
}

interface MenuOpen {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  pressPoint: PressPoint
  placePressPoint: (nextPoint: PressPoint) => void
}

interface SubOpen {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
}

interface MenuRadioSelection {
  selectedChoice: string | null
  pickChoice: (choice: string) => void
}

interface MenuFace {
  pressed: boolean
}

interface RowLook {
  isPressed: boolean
  isDisabled: boolean
  isInset: boolean
  style: StyleProp<ViewStyle> | undefined
}

type MenuWordsLook = Looks['words'] | Looks['wordsDestructive']

interface MenuWordProps {
  tone: MenuVariant
  word: string
}

interface MenuWordsProps {
  children: ReactNode
  tone: MenuVariant
}

interface PlainWordsProps {
  children: ReactNode
}

interface MarkSlotProps {
  isShown: boolean
  children: ReactNode
}

interface ContextMenuProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: OpenChange
  children: ReactNode
  entrance?: EntrancePreset
}

interface ContextMenuTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface ContextMenuContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ContextMenuItemProps {
  children: ReactNode
  inset?: boolean
  variant?: MenuVariant
  disabled?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface ContextMenuCheckboxItemProps {
  children: ReactNode
  checked?: MenuChecked
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface ContextMenuRadioItemProps {
  value: string
  children: ReactNode
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface ContextMenuLabelProps {
  children: ReactNode
  inset?: boolean
  style?: StyleProp<TextStyle>
}

interface ContextMenuSeparatorProps {
  style?: StyleProp<ViewStyle>
}

interface ContextMenuShortcutProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface ContextMenuGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ContextMenuPortalProps {
  children: ReactNode
}

interface ContextMenuSubProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: OpenChange
  children: ReactNode
}

interface ContextMenuSubContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ContextMenuSubTriggerProps {
  children: ReactNode
  inset?: boolean
  style?: StyleProp<ViewStyle>
}

interface ContextMenuRadioGroupProps {
  value?: string
  onValueChange?: (selected: string) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

function MenuWord({ tone, word }: MenuWordProps) {
  const looks = useLooks(describeLooks)
  const wordsLook = pickWordsLook(tone, looks)

  return <Text style={wordsLook}>{word}</Text>
}

function MenuWordList({ children, tone }: MenuWordsProps) {
  function showWordPart(part: ReactNode) {
    const isBlank = readIsBlankWord(part)

    if (isBlank) {
      return null
    }

    const isPartWords = typeof part == 'string'

    if (isPartWords) {
      return <MenuWord tone={tone} word={part} />
    }

    return part
  }

  return Children.map(children, showWordPart)
}

function MenuWords({ children, tone }: MenuWordsProps) {
  const isWords = typeof children == 'string'

  if (isWords) {
    return <MenuWord tone={tone} word={children} />
  }

  return <MenuWordList tone={tone}>{children}</MenuWordList>
}

function PlainWords({ children }: PlainWordsProps) {
  const looks = useLooks(describeLooks)
  const isWords = typeof children == 'string'

  if (isWords) {
    return <Text style={looks.words}>{children}</Text>
  }

  return children
}

function MarkSlot({ isShown, children }: MarkSlotProps) {
  const looks = useLooks(describeLooks)
  const isMarkHidden = isShown == false

  if (isMarkHidden) {
    return <View style={looks.markSlot} />
  }

  return <View style={looks.markSlot}>{children}</View>
}

export function ContextMenu({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  entrance = 'rise',
}: ContextMenuProps) {
  const openFlag = useControlledOpen(open, defaultOpen, onOpenChange)
  const [pressPoint, setPressPoint] = useState<PressPoint>(
    createRestingPressPoint,
  )

  function placePressPoint(nextPoint: PressPoint) {
    setPressPoint(nextPoint)
  }

  const menuOpen: MenuOpen = {
    isOpen: openFlag.isOpen,
    changeOpen: openFlag.changeOpen,
    pressPoint,
    placePressPoint,
  }

  return (
    <Entrance preset={entrance}>
      <sharedMenuOpen.Provider value={menuOpen}>
        {children}
      </sharedMenuOpen.Provider>
    </Entrance>
  )
}

export function ContextMenuTrigger({
  children,
  label,
  style,
}: ContextMenuTriggerProps) {
  const menuOpen = useMenuOpen()

  function handleTriggerLongPress(press: GestureResponderEvent) {
    const nextPoint: PressPoint = {
      pageX: press.nativeEvent.pageX,
      pageY: press.nativeEvent.pageY,
    }

    menuOpen.placePressPoint(nextPoint)
    menuOpen.changeOpen(true)
  }

  const isStyleMissing = style == null

  if (isStyleMissing) {
    return (
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        onLongPress={handleTriggerLongPress}
      >
        <PlainWords>{children}</PlainWords>
      </Pressable>
    )
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onLongPress={handleTriggerLongPress}
      style={style}
    >
      <PlainWords>{children}</PlainWords>
    </Pressable>
  )
}

export function ContextMenuContent({
  children,
  style,
}: ContextMenuContentProps) {
  const looks = useLooks(describeLooks)
  const menuOpen = useMenuOpen()

  const selectionMotion = useSelectionMotion()
  const { isShown, isClosing, shrinkWhenClosed } = usePanelWindow(
    menuOpen.isOpen,
  )

  function handleDismissPress() {
    shrinkWhenClosed()
    menuOpen.changeOpen(false)
  }

  if (isShown == false) {
    return null
  }

  // pageX is the physical left of the finger, so the card uses left rather than start.
  const fingerPlace = {
    top: menuOpen.pressPoint.pageY,
    left: menuOpen.pressPoint.pageX,
  }

  const isClassic = selectionMotion == 'classic'
  const menu = (
    <View accessibilityRole="menu" accessibilityViewIsModal>
      <PlainWords>{children}</PlainWords>
    </View>
  )

  return (
    <Modal
      animationType={pickWindowFade(isClassic)}
      statusBarTranslucent
      transparent
      visible
      onRequestClose={handleDismissPress}
    >
      <View style={looks.frame}>
        <Pressable
          accessible={false}
          style={looks.outside}
          onPress={handleDismissPress}
        />

        {isClassic && (
          <Entrance
            preset="rise"
            style={[looks.card, looks.placedCard, fingerPlace, style]}
          >
            {menu}
          </Entrance>
        )}

        {isClassic == false && (
          <GrowingPanel
            from={{ ...fingerPlace, width: 0, height: 0 }}
            isClosing={isClosing}
            place={fingerPlace}
            style={[looks.card, style]}
          >
            {menu}
          </GrowingPanel>
        )}
      </View>
    </Modal>
  )
}

function pickWindowFade(isClassic: boolean) {
  if (isClassic) {
    return 'fade'
  }

  return 'none'
}

export function ContextMenuItem({
  children,
  inset = false,
  variant = 'default',
  disabled = false,
  onPress,
  style,
}: ContextMenuItemProps) {
  const looks = useLooks(describeLooks)
  const menuOpen = useMenuOpen()

  function handleRowPress() {
    const isPressBlocked = disabled

    if (isPressBlocked) {
      return
    }

    const hasSelect = onPress != null

    if (hasSelect) {
      onPress()
    }

    menuOpen.changeOpen(false)
  }

  function pickRowFace({ pressed }: MenuFace) {
    return pickRowLook(
      {
        isPressed: pressed,
        isDisabled: disabled,
        isInset: inset,
        style,
      },
      looks,
    )
  }

  return (
    <Pressable
      accessibilityRole="menuitem"
      accessibilityState={{ disabled }}
      disabled={disabled}
      style={pickRowFace}
      onPress={handleRowPress}
    >
      <MenuWords tone={variant}>{children}</MenuWords>
    </Pressable>
  )
}

export function ContextMenuCheckboxItem({
  children,
  checked = false,
  onCheckedChange,
  disabled = false,
  style,
}: ContextMenuCheckboxItemProps) {
  const looks = useLooks(describeLooks)
  const showsCheck = readShowsCheck(checked)
  const accessibilityChecked = pickAccessibilityChecked(checked)

  function handleCheckPress() {
    const isPressBlocked = disabled

    if (isPressBlocked) {
      return
    }

    const isMissingChange = onCheckedChange == null

    if (isMissingChange) {
      return
    }

    const nextChecked = pickNextMenuChecked(checked)

    onCheckedChange(nextChecked)
  }

  function pickRowFace({ pressed }: MenuFace) {
    return pickRowLook(
      {
        isPressed: pressed,
        isDisabled: disabled,
        isInset: false,
        style,
      },
      looks,
    )
  }

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: accessibilityChecked, disabled }}
      aria-checked={accessibilityChecked}
      disabled={disabled}
      style={pickRowFace}
      onPress={handleCheckPress}
    >
      <MarkSlot isShown={showsCheck}>
        <CheckMark />
      </MarkSlot>

      <PlainWords>{children}</PlainWords>
    </Pressable>
  )
}

export function ContextMenuRadioItem({
  value: choice,
  children,
  disabled = false,
  style,
}: ContextMenuRadioItemProps) {
  const looks = useLooks(describeLooks)
  const selection = useMenuRadio()
  const isSelected = readIsRadioSelected(selection.selectedChoice, choice)

  function handleChoicePress() {
    const isPressBlocked = disabled

    if (isPressBlocked) {
      return
    }

    selection.pickChoice(choice)
  }

  function pickRowFace({ pressed }: MenuFace) {
    return pickRowLook(
      {
        isPressed: pressed,
        isDisabled: disabled,
        isInset: false,
        style,
      },
      looks,
    )
  }

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected, disabled }}
      aria-checked={isSelected}
      disabled={disabled}
      style={pickRowFace}
      onPress={handleChoicePress}
    >
      <MarkSlot isShown={isSelected}>
        <View style={looks.radioDot} />
      </MarkSlot>

      <PlainWords>{children}</PlainWords>
    </Pressable>
  )
}

export function ContextMenuLabel({
  children,
  inset = false,
  style,
}: ContextMenuLabelProps) {
  const looks = useLooks(describeLooks)
  const labelLook = pickLabelLook(inset, style, looks)

  return <Text style={labelLook}>{children}</Text>
}

export function ContextMenuSeparator({ style }: ContextMenuSeparatorProps) {
  const looks = useLooks(describeLooks)

  return (
    <View
      accessibilityRole="none"
      accessible={false}
      style={[looks.separator, style]}
    />
  )
}

export function ContextMenuShortcut({
  children,
  style,
}: ContextMenuShortcutProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.trailing, style]}>{children}</Text>
}

export function ContextMenuGroup({ children, style }: ContextMenuGroupProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={[looks.group, style]}>
      <PlainWords>{children}</PlainWords>
    </View>
  )
}

export function ContextMenuSub({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
}: ContextMenuSubProps) {
  const subOpen = useControlledOpen(open, defaultOpen, onOpenChange)

  return (
    <sharedSubOpen.Provider value={subOpen}>{children}</sharedSubOpen.Provider>
  )
}

export function ContextMenuSubContent({
  children,
  style,
}: ContextMenuSubContentProps) {
  const looks = useLooks(describeLooks)
  const subOpen = useSubOpen()
  const isClosed = subOpen.isOpen == false

  if (isClosed) {
    return null
  }

  return (
    <View style={[looks.card, looks.subCard, style]}>
      <PlainWords>{children}</PlainWords>
    </View>
  )
}

export function ContextMenuSubTrigger({
  children,
  inset = false,
  style,
}: ContextMenuSubTriggerProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const subOpen = useSubOpen()

  function handleSubTriggerPress() {
    const nextOpen = subOpen.isOpen == false

    subOpen.changeOpen(nextOpen)
  }

  function pickRowFace({ pressed }: MenuFace) {
    return pickRowLook(
      {
        isPressed: pressed,
        isDisabled: false,
        isInset: inset,
        style,
      },
      looks,
    )
  }

  return (
    <Pressable
      accessibilityRole="menuitem"
      accessibilityState={{ expanded: subOpen.isOpen }}
      aria-expanded={subOpen.isOpen}
      style={pickRowFace}
      onPress={handleSubTriggerPress}
    >
      <PlainWords>{children}</PlainWords>

      <View style={looks.trailingIcon}>
        <ChevronRightMark color={theme.mutedForeground} />
      </View>
    </Pressable>
  )
}

export function ContextMenuRadioGroup({
  value: controlledChoice,
  onValueChange,
  children,
  style,
}: ContextMenuRadioGroupProps) {
  const looks = useLooks(describeLooks)
  const [storedChoice, setStoredChoice] = useState<string | null>(null)
  const selectedChoice = readSelectedChoice(controlledChoice, storedChoice)

  function pickChoice(choice: string) {
    const isUncontrolled = controlledChoice == null

    if (isUncontrolled) {
      setStoredChoice(choice)
    }

    const isMissingChange = onValueChange == null

    if (isMissingChange) {
      return
    }

    onValueChange(choice)
  }

  const selection: MenuRadioSelection = {
    selectedChoice,
    pickChoice,
  }

  return (
    <sharedMenuRadio.Provider value={selection}>
      <View accessibilityRole="radiogroup" style={[looks.group, style]}>
        {children}
      </View>
    </sharedMenuRadio.Provider>
  )
}

const menuMinWidth = 128
const insetStartPadding = 32
const menuBorderWidth = 1
const separatorThickness = 1

function describeLooks(theme: Theme) {
  const radioDotSize = theme.switchThumb / 2

  const looks = StyleSheet.create({
    frame: {
      flex: 1,
    },
    outside: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.transparent,
    },
    card: {
      minWidth: menuMinWidth,
      backgroundColor: theme.background,
      borderWidth: menuBorderWidth,
      borderColor: theme.border,
      borderRadius: theme.radiusPanel,
      boxShadow: theme.panelShadow,
      padding: theme.actionGap,
    },
    placedCard: {
      position: 'absolute',
      zIndex: 1,
    },
    subCard: {
      marginTop: theme.captionGap,
    },
    group: {
      gap: theme.captionGap,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
      borderRadius: theme.radiusMedium,
      paddingStart: theme.actionGap,
      paddingEnd: theme.actionGap,
      paddingVertical: theme.captionGap,
    },
    rowPressed: {
      backgroundColor: theme.accent,
    },
    rowDisabled: {
      opacity: theme.disabledOpacity,
    },
    inset: {
      paddingStart: insetStartPadding,
    },
    label: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
      paddingStart: theme.actionGap,
      paddingEnd: theme.actionGap,
      paddingVertical: theme.captionGap,
    },
    words: {
      flexShrink: 1,
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    wordsDestructive: {
      flexShrink: 1,
      color: theme.destructive,
      fontSize: theme.labelSize,
    },
    markSlot: {
      width: theme.labelSize,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioDot: {
      width: radioDotSize,
      height: radioDotSize,
      borderRadius: radioDotSize / 2,
      backgroundColor: theme.primary,
    },
    trailing: {
      marginStart: 'auto',
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    trailingIcon: {
      marginStart: 'auto',
    },
    separator: {
      marginVertical: theme.captionGap,
      height: separatorThickness,
      backgroundColor: theme.border,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function createRestingPressPoint(): PressPoint {
  return {
    pageX: RESTING_EDGE,
    pageY: RESTING_EDGE,
  }
}

function pickNextMenuChecked(checked: MenuChecked): boolean {
  switch (checked) {
    case 'indeterminate':
      return true

    case true:
      return false

    case false:
      return true
  }
}

function readShowsCheck(checked: MenuChecked): boolean {
  switch (checked) {
    case 'indeterminate':
      return true

    case true:
      return true

    case false:
      return false
  }
}

function pickAccessibilityChecked(checked: MenuChecked): boolean | 'mixed' {
  switch (checked) {
    case 'indeterminate':
      return 'mixed'

    case true:
      return true

    case false:
      return false
  }
}

function pickWordsLook(variant: MenuVariant, looks: Looks): MenuWordsLook {
  switch (variant) {
    case 'default':
      return looks.words

    case 'destructive':
      return looks.wordsDestructive
  }
}

function pickInsetLook(isInset: boolean, looks: Looks) {
  const hasInset = isInset

  if (hasInset) {
    return looks.inset
  }

  return null
}

function pickFlushRowLook(rowLook: RowLook, looks: Looks) {
  const isPressBlocked = rowLook.isDisabled

  if (isPressBlocked) {
    return [looks.row, looks.rowDisabled, rowLook.style]
  }

  const isFacePressed = rowLook.isPressed

  if (isFacePressed) {
    return [looks.row, looks.rowPressed, rowLook.style]
  }

  return [looks.row, rowLook.style]
}

function pickInsetRowLook(rowLook: RowLook, looks: Looks) {
  const isPressBlocked = rowLook.isDisabled

  if (isPressBlocked) {
    return [looks.row, looks.rowDisabled, looks.inset, rowLook.style]
  }

  const isFacePressed = rowLook.isPressed

  if (isFacePressed) {
    return [looks.row, looks.rowPressed, looks.inset, rowLook.style]
  }

  return [looks.row, looks.inset, rowLook.style]
}

function pickRowLook(rowLook: RowLook, looks: Looks) {
  const hasInset = rowLook.isInset

  if (hasInset) {
    return pickInsetRowLook(rowLook, looks)
  }

  return pickFlushRowLook(rowLook, looks)
}

function pickLabelLook(
  isInset: boolean,
  style: StyleProp<TextStyle> | undefined,
  looks: Looks,
) {
  const insetLook = pickInsetLook(isInset, looks)

  return [looks.label, insetLook, style]
}

// Drops the line breaks JSX inserts between a label and a shortcut.
function readIsBlankWord(part: ReactNode): boolean {
  const isPartWords = typeof part == 'string'

  if (isPartWords) {
    return part.trim() == ''
  }

  return false
}

function readSelectedChoice(
  controlledChoice: string | undefined,
  storedChoice: string | null,
): string | null {
  const isControlled = controlledChoice != null

  if (isControlled) {
    return controlledChoice
  }

  return storedChoice
}

function readIsRadioSelected(
  selectedChoice: string | null,
  choice: string,
): boolean {
  const isNothingSelected = selectedChoice == null

  if (isNothingSelected) {
    return false
  }

  return selectedChoice == choice
}

function useMenuOpen(): MenuOpen {
  const menuOpen = useContext(sharedMenuOpen)

  const isMissingMenu = menuOpen == null

  if (isMissingMenu) {
    throw new Error('ContextMenu parts must sit inside ContextMenu')
  }

  return menuOpen
}

function useSubOpen(): SubOpen {
  const subOpen = useContext(sharedSubOpen)

  const isMissingSub = subOpen == null

  if (isMissingSub) {
    throw new Error('ContextMenuSub parts must sit inside ContextMenuSub')
  }

  return subOpen
}

function useMenuRadio(): MenuRadioSelection {
  const selection = useContext(sharedMenuRadio)

  const isMissingRadio = selection == null

  if (isMissingRadio) {
    throw new Error(
      'ContextMenuRadioItem must sit inside ContextMenuRadioGroup',
    )
  }

  return selection
}

export function ContextMenuPortal({ children }: ContextMenuPortalProps) {
  return children
}
const RESTING_EDGE = 0

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedMenuOpen = createContext<MenuOpen | null>(null)
const sharedSubOpen = createContext<SubOpen | null>(null)
const sharedMenuRadio = createContext<MenuRadioSelection | null>(null)

prepareLooks(describeLooks)
