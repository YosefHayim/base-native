import {
  Children,
  createContext,
  type ReactNode,
  useContext,
  useRef,
  useState,
} from 'react'
import {
  Modal,
  Pressable,
  type PressableInstance,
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

type MenuChecked = boolean | 'indeterminate'
type MenuRowVariant = 'default' | 'destructive'

interface MenuAnchor {
  pageX: number
  pageY: number
  width: number
  height: number
}

interface MenuOpen {
  isOpen: boolean
  anchor: MenuAnchor | null
  changeOpen: (nextOpen: boolean) => void
  rememberAnchor: (nextAnchor: MenuAnchor) => void
}

interface MenuSubOpen {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
}

interface MenuRadioSelection {
  shownChoice: string | null
  pickChoice: (choice: string) => void
}

interface MenuFaceProps {
  pressed: boolean
}

interface RowFace {
  pressed: boolean
  isDisabled: boolean
  isInset: boolean
  rowStyle: StyleProp<ViewStyle> | undefined
}

interface MenuWordsProps {
  children: ReactNode
  tone: TextStyle
}

interface MenuCheckMarkProps {
  isShown: boolean
}

interface MenuRadioMarkProps {
  isSelected: boolean
}

interface MenuFlowCardProps {
  children: ReactNode
  sideOffset: number
  style: StyleProp<ViewStyle> | undefined
}

interface MenuAnchoredCardProps {
  anchor: MenuAnchor
  children: ReactNode
  isClosing: boolean
  onDismiss: () => void
  sideOffset: number
  style: StyleProp<ViewStyle> | undefined
}

interface DropdownMenuProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface DropdownMenuPortalProps {
  children: ReactNode
}

interface DropdownMenuTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface DropdownMenuContentProps {
  children: ReactNode
  sideOffset?: number
  style?: StyleProp<ViewStyle>
}

interface DropdownMenuGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface DropdownMenuLabelProps {
  children: ReactNode
  inset?: boolean
  style?: StyleProp<TextStyle>
}

interface DropdownMenuItemProps {
  children: ReactNode
  inset?: boolean
  variant?: MenuRowVariant
  disabled?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface DropdownMenuCheckboxItemProps {
  children: ReactNode
  checked?: MenuChecked
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface DropdownMenuRadioGroupProps {
  value?: string
  onValueChange?: (selected: string) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface DropdownMenuRadioItemProps {
  value: string
  children: ReactNode
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface DropdownMenuSeparatorProps {
  style?: StyleProp<ViewStyle>
}

interface DropdownMenuShortcutProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface DropdownMenuSubProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface DropdownMenuSubTriggerProps {
  children: ReactNode
  inset?: boolean
  style?: StyleProp<ViewStyle>
}

interface DropdownMenuSubContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

function MenuWords({ children, tone }: MenuWordsProps) {
  function showMenuWord(node: ReactNode) {
    const isWords = typeof node == 'string'

    if (isWords) {
      return <Text style={tone}>{node}</Text>
    }

    return node
  }

  return Children.map(children, showMenuWord)
}

function MenuCheckMark({ isShown }: MenuCheckMarkProps) {
  const looks = useLooks(describeLooks)
  const isHidden = isShown == false

  if (isHidden) {
    return <View style={looks.markSlot} />
  }

  return (
    <View style={looks.markSlot}>
      <CheckMark />
    </View>
  )
}

function MenuRadioMark({ isSelected }: MenuRadioMarkProps) {
  const looks = useLooks(describeLooks)
  const isHidden = isSelected == false

  if (isHidden) {
    return <View style={looks.markSlot} />
  }

  return (
    <View style={looks.markSlot}>
      <View style={looks.radioMark} />
    </View>
  )
}

function MenuFlowCard({ children, sideOffset, style }: MenuFlowCardProps) {
  const looks = useLooks(describeLooks)
  const flowGap = createFlowGap(sideOffset, looks)

  return (
    <View accessibilityRole="menu" style={[looks.card, flowGap, style]}>
      {children}
    </View>
  )
}

function MenuAnchoredCard({
  anchor,
  children,
  isClosing,
  onDismiss,
  sideOffset,
  style,
}: MenuAnchoredCardProps) {
  const looks = useLooks(describeLooks)
  const selectionMotion = useSelectionMotion()

  const triggerFrame = {
    left: anchor.pageX,
    top: anchor.pageY,
    width: anchor.width,
    height: anchor.height,
  }

  // pageX from measureInWindow is the physical left edge.
  const cardPlace = {
    left: anchor.pageX,
    top: anchor.pageY + anchor.height + sideOffset,
  }

  return (
    <Modal animationType="none" onRequestClose={onDismiss} transparent visible>
      <View pointerEvents="box-none" style={looks.dismissFrame}>
        <Pressable onPress={onDismiss} style={looks.dismissFill} />

        {selectionMotion == 'classic' && (
          <View
            accessibilityRole="menu"
            onStartShouldSetResponder={claimMenuCard}
            style={[looks.card, looks.placedCard, cardPlace, style]}
          >
            {children}
          </View>
        )}

        {selectionMotion == 'liquid' && (
          <GrowingPanel
            accessibilityRole="menu"
            from={triggerFrame}
            isClosing={isClosing}
            onStartShouldSetResponder={claimMenuCard}
            place={cardPlace}
            style={[looks.card, style]}
          >
            {children}
          </GrowingPanel>
        )}
      </View>
    </Modal>
  )
}

export function DropdownMenu({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  style,
  entrance = 'rise',
}: DropdownMenuProps) {
  const looks = useLooks(describeLooks)
  const [storedAnchor, setStoredAnchor] = useState<MenuAnchor | null>(null)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  function rememberAnchor(nextAnchor: MenuAnchor) {
    const isSameAnchor = isSameMenuAnchor(storedAnchor, nextAnchor)

    if (isSameAnchor) {
      return
    }

    setStoredAnchor(nextAnchor)
  }

  const openFlags: MenuOpen = {
    isOpen,
    anchor: storedAnchor,
    changeOpen,
    rememberAnchor,
  }

  return (
    <Entrance preset={entrance}>
      <sharedMenuOpen.Provider value={openFlags}>
        <View style={[looks.root, style]}>{children}</View>
      </sharedMenuOpen.Provider>
    </Entrance>
  )
}

export function DropdownMenuTrigger({
  children,
  label,
  style,
}: DropdownMenuTriggerProps) {
  const looks = useLooks(describeLooks)
  const menuOpen = useMenuOpen()
  const triggerRef = useRef<PressableInstance | null>(null)

  function rememberTriggerFrame(
    pageX: number,
    pageY: number,
    width: number,
    height: number,
  ) {
    menuOpen.rememberAnchor({ pageX, pageY, width, height })
  }

  function readTriggerFrame() {
    const trigger = triggerRef.current

    const isMissingTrigger = trigger == null

    if (isMissingTrigger) {
      return
    }

    trigger.measureInWindow(rememberTriggerFrame)
  }

  function handleTriggerLayout() {
    readTriggerFrame()
  }

  function handleTriggerPress() {
    readTriggerFrame()

    const nextOpen = menuOpen.isOpen == false

    menuOpen.changeOpen(nextOpen)
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ expanded: menuOpen.isOpen }}
      aria-expanded={menuOpen.isOpen}
      onLayout={handleTriggerLayout}
      onPress={handleTriggerPress}
      ref={triggerRef}
      style={[looks.trigger, style]}
    >
      {children}
    </Pressable>
  )
}

export function DropdownMenuContent({
  children,
  sideOffset = MENU_SIDE_OFFSET,
  style,
}: DropdownMenuContentProps) {
  const menuOpen = useMenuOpen()
  const anchor = menuOpen.anchor

  const { isShown, isClosing, shrinkWhenClosed } = usePanelWindow(
    menuOpen.isOpen,
  )

  function handleOutsidePress() {
    shrinkWhenClosed()
    menuOpen.changeOpen(false)
  }

  if (isShown == false) {
    return null
  }

  const isUnplaced = anchor == null

  if (isUnplaced) {
    return (
      <MenuFlowCard sideOffset={sideOffset} style={style}>
        {children}
      </MenuFlowCard>
    )
  }

  return (
    <MenuAnchoredCard
      anchor={anchor}
      isClosing={isClosing}
      onDismiss={handleOutsidePress}
      sideOffset={sideOffset}
      style={style}
    >
      {children}
    </MenuAnchoredCard>
  )
}

export function DropdownMenuGroup({ children, style }: DropdownMenuGroupProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.group, style]}>{children}</View>
}

export function DropdownMenuLabel({
  children,
  inset = false,
  style,
}: DropdownMenuLabelProps) {
  const looks = useLooks(describeLooks)
  const labelLook = pickLabelLook(inset, style, looks)

  return <Text style={labelLook}>{children}</Text>
}

export function DropdownMenuItem({
  children,
  inset = false,
  variant = 'default',
  disabled = false,
  onPress,
  style,
}: DropdownMenuItemProps) {
  const looks = useLooks(describeLooks)
  const menuOpen = useMenuOpen()
  const tone = pickRowTone(variant, looks)

  function publishSelect() {
    const isMissingSelect = onPress == null

    if (isMissingSelect) {
      return
    }

    onPress()
  }

  function handleRowPress() {
    const isPressBlocked = disabled

    if (isPressBlocked) {
      return
    }

    publishSelect()
    menuOpen.changeOpen(false)
  }

  function pickRowFace({ pressed }: MenuFaceProps) {
    return pickRowLook(
      {
        pressed,
        isDisabled: disabled,
        isInset: inset,
        rowStyle: style,
      },
      looks,
    )
  }

  return (
    <Pressable
      accessibilityRole="menuitem"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={handleRowPress}
      style={pickRowFace}
    >
      <MenuWords tone={tone}>{children}</MenuWords>
    </Pressable>
  )
}

export function DropdownMenuCheckboxItem({
  children,
  checked = false,
  onCheckedChange,
  disabled = false,
  style,
}: DropdownMenuCheckboxItemProps) {
  const looks = useLooks(describeLooks)
  const accessibilityChecked = pickCheckboxAccessibility(checked)
  const isCheckShown = shouldShowCheck(checked)

  function handleCheckboxPress() {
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

  function pickCheckboxFace({ pressed }: MenuFaceProps) {
    return pickRowLook(
      {
        pressed,
        isDisabled: disabled,
        isInset: false,
        rowStyle: style,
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
      onPress={handleCheckboxPress}
      style={pickCheckboxFace}
    >
      <MenuCheckMark isShown={isCheckShown} />
      <MenuWords tone={looks.toneDefault}>{children}</MenuWords>
    </Pressable>
  )
}

export function DropdownMenuRadioGroup({
  value: selectedChoice,
  onValueChange,
  children,
  style,
}: DropdownMenuRadioGroupProps) {
  const looks = useLooks(describeLooks)
  const [storedChoice, setStoredChoice] = useState<string | null>(null)
  const shownChoice = selectedChoice ?? storedChoice

  function pickChoice(choice: string) {
    const isUncontrolled = selectedChoice == null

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
    shownChoice,
    pickChoice,
  }

  return (
    <sharedMenuRadio.Provider value={selection}>
      <View style={[looks.group, style]}>{children}</View>
    </sharedMenuRadio.Provider>
  )
}

export function DropdownMenuRadioItem({
  value: choice,
  children,
  disabled = false,
  style,
}: DropdownMenuRadioItemProps) {
  const looks = useLooks(describeLooks)
  const selection = useMenuRadio()
  const isSelected = selection.shownChoice == choice

  function handleRadioPress() {
    const isPressBlocked = disabled

    if (isPressBlocked) {
      return
    }

    selection.pickChoice(choice)
  }

  function pickRadioFace({ pressed }: MenuFaceProps) {
    return pickRowLook(
      {
        pressed,
        isDisabled: disabled,
        isInset: false,
        rowStyle: style,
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
      onPress={handleRadioPress}
      style={pickRadioFace}
    >
      <MenuRadioMark isSelected={isSelected} />
      <MenuWords tone={looks.toneDefault}>{children}</MenuWords>
    </Pressable>
  )
}

export function DropdownMenuSeparator({ style }: DropdownMenuSeparatorProps) {
  const looks = useLooks(describeLooks)

  return (
    <View
      accessibilityRole="none"
      accessible={false}
      style={[looks.separator, style]}
    />
  )
}

export function DropdownMenuShortcut({
  children,
  style,
}: DropdownMenuShortcutProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.endNote, style]}>{children}</Text>
}

export function DropdownMenuSub({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  style,
}: DropdownMenuSubProps) {
  const looks = useLooks(describeLooks)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  const subFlags: MenuSubOpen = {
    isOpen,
    changeOpen,
  }

  return (
    <sharedSubOpen.Provider value={subFlags}>
      <View style={[looks.sub, style]}>{children}</View>
    </sharedSubOpen.Provider>
  )
}

export function DropdownMenuSubTrigger({
  children,
  inset = false,
  style,
}: DropdownMenuSubTriggerProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const subOpen = useSubOpen()

  function handleSubTriggerPress() {
    const nextOpen = subOpen.isOpen == false

    subOpen.changeOpen(nextOpen)
  }

  function pickSubTriggerFace({ pressed }: MenuFaceProps) {
    return pickRowLook(
      {
        pressed,
        isDisabled: false,
        isInset: inset,
        rowStyle: style,
      },
      looks,
    )
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: subOpen.isOpen }}
      aria-expanded={subOpen.isOpen}
      onPress={handleSubTriggerPress}
      style={pickSubTriggerFace}
    >
      <MenuWords tone={looks.toneDefault}>{children}</MenuWords>
      <View style={looks.endIcon}>
        <ChevronRightMark color={theme.mutedForeground} />
      </View>
    </Pressable>
  )
}

export function DropdownMenuSubContent({
  children,
  style,
}: DropdownMenuSubContentProps) {
  const looks = useLooks(describeLooks)
  const subOpen = useSubOpen()
  const isClosed = subOpen.isOpen == false

  if (isClosed) {
    return null
  }

  return (
    <View accessibilityRole="menu" style={[looks.card, style]}>
      {children}
    </View>
  )
}

const INSET_PADDING_START = 32
const MENU_SIDE_OFFSET = 4

const menuMinWidth = 128
const menuBorderWidth = 1
const separatorThickness = 1

function describeLooks(theme: Theme) {
  const radioMarkSize = theme.switchThumb / 2

  const looks = StyleSheet.create({
    root: {
      alignItems: 'flex-start',
      flexDirection: 'column',
    },
    trigger: {
      alignSelf: 'flex-start',
      justifyContent: 'center',
      minHeight: theme.controlHeight,
    },
    dismissFrame: {
      flex: 1,
    },
    dismissFill: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.transparent,
    },
    placedCard: {
      position: 'absolute',
      alignSelf: 'flex-start',
      zIndex: 1,
    },
    card: {
      flexDirection: 'column',
      minWidth: menuMinWidth,
      backgroundColor: theme.background,
      borderColor: theme.border,
      borderWidth: menuBorderWidth,
      borderRadius: theme.radiusPanel,
      boxShadow: theme.panelShadow,
      padding: theme.actionGap,
    },
    flowGap: {
      marginTop: MENU_SIDE_OFFSET,
    },
    separator: {
      marginVertical: theme.captionGap,
      height: separatorThickness,
      width: '100%',
      backgroundColor: theme.border,
    },
    group: {
      width: '100%',
    },
    sub: {
      width: '100%',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
      width: '100%',
      paddingHorizontal: theme.actionGap,
      paddingVertical: theme.captionGap,
      borderRadius: theme.radiusMedium,
    },
    pressedRow: {
      backgroundColor: theme.accent,
    },
    disabled: {
      opacity: theme.disabledOpacity,
    },
    inset: {
      paddingStart: INSET_PADDING_START,
    },
    toneDefault: {
      color: theme.foreground,
      flexShrink: 1,
      fontSize: theme.labelSize,
    },
    toneDestructive: {
      color: theme.destructive,
      flexShrink: 1,
      fontSize: theme.labelSize,
    },
    label: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
      paddingHorizontal: theme.actionGap,
      paddingVertical: theme.captionGap,
    },
    labelInset: {
      paddingStart: INSET_PADDING_START,
    },
    endNote: {
      marginStart: 'auto',
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    endIcon: {
      marginStart: 'auto',
    },
    markSlot: {
      width: theme.switchThumb,
      height: theme.switchThumb,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioMark: {
      width: radioMarkSize,
      height: radioMarkSize,
      borderRadius: radioMarkSize / 2,
      backgroundColor: theme.primary,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function isSameMenuAnchor(
  currentAnchor: MenuAnchor | null,
  nextAnchor: MenuAnchor,
) {
  const isMissingAnchor = currentAnchor == null

  if (isMissingAnchor) {
    return false
  }

  const isDifferentX = currentAnchor.pageX != nextAnchor.pageX

  if (isDifferentX) {
    return false
  }

  const isDifferentY = currentAnchor.pageY != nextAnchor.pageY

  if (isDifferentY) {
    return false
  }

  const isDifferentWidth = currentAnchor.width != nextAnchor.width

  if (isDifferentWidth) {
    return false
  }

  return currentAnchor.height == nextAnchor.height
}

function missingMenu(): never {
  throw new Error('Dropdown menu parts must sit inside DropdownMenu')
}

function useMenuOpen() {
  return useContext(sharedMenuOpen) ?? missingMenu()
}

function missingSub(): never {
  throw new Error('Dropdown menu submenu parts must sit inside DropdownMenuSub')
}

function useSubOpen() {
  return useContext(sharedSubOpen) ?? missingSub()
}

function missingRadio(): never {
  throw new Error(
    'DropdownMenuRadioItem must sit inside DropdownMenuRadioGroup',
  )
}

function useMenuRadio() {
  return useContext(sharedMenuRadio) ?? missingRadio()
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

function pickCheckboxAccessibility(checked: MenuChecked): boolean | 'mixed' {
  switch (checked) {
    case 'indeterminate':
      return 'mixed'

    case true:
      return true

    case false:
      return false
  }
}

function shouldShowCheck(checked: MenuChecked) {
  const isMixed = checked == 'indeterminate'

  if (isMixed) {
    return true
  }

  return checked
}

function pickRowTone(variant: MenuRowVariant, looks: Looks): TextStyle {
  switch (variant) {
    case 'default':
      return looks.toneDefault

    case 'destructive':
      return looks.toneDestructive
  }
}

function pickRestingRow(
  isInset: boolean,
  rowStyle: StyleProp<ViewStyle> | undefined,
  looks: Looks,
) {
  const hasInset = isInset

  if (hasInset) {
    return [looks.row, looks.inset, rowStyle]
  }

  return [looks.row, rowStyle]
}

function pickPressedRow(
  isInset: boolean,
  rowStyle: StyleProp<ViewStyle> | undefined,
  looks: Looks,
) {
  const hasInset = isInset

  if (hasInset) {
    return [looks.row, looks.inset, looks.pressedRow, rowStyle]
  }

  return [looks.row, looks.pressedRow, rowStyle]
}

function pickBlockedRow(
  isInset: boolean,
  rowStyle: StyleProp<ViewStyle> | undefined,
  looks: Looks,
) {
  const hasInset = isInset

  if (hasInset) {
    return [looks.row, looks.inset, looks.disabled, rowStyle]
  }

  return [looks.row, looks.disabled, rowStyle]
}

function pickRowLook(
  { pressed, isDisabled, isInset, rowStyle }: RowFace,
  looks: Looks,
) {
  const isPressBlocked = isDisabled

  if (isPressBlocked) {
    return pickBlockedRow(isInset, rowStyle, looks)
  }

  const isPressed = pressed

  if (isPressed) {
    return pickPressedRow(isInset, rowStyle, looks)
  }

  return pickRestingRow(isInset, rowStyle, looks)
}

function pickLabelLook(
  isInset: boolean,
  labelStyle: StyleProp<TextStyle> | undefined,
  looks: Looks,
) {
  const hasInset = isInset

  if (hasInset) {
    return [looks.label, looks.labelInset, labelStyle]
  }

  return [looks.label, labelStyle]
}

function createFlowGap(sideOffset: number, looks: Looks): StyleProp<ViewStyle> {
  const isDefaultGap = sideOffset == MENU_SIDE_OFFSET

  if (isDefaultGap) {
    return looks.flowGap
  }

  return {
    marginTop: sideOffset,
  }
}

function claimMenuCard() {
  return true
}

export function DropdownMenuPortal({ children }: DropdownMenuPortalProps) {
  return children
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedMenuOpen = createContext<MenuOpen | null>(null)
const sharedSubOpen = createContext<MenuSubOpen | null>(null)
const sharedMenuRadio = createContext<MenuRadioSelection | null>(null)

prepareLooks(describeLooks)
