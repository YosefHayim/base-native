import {
  Children,
  createContext,
  type ReactNode,
  useContext,
  useId,
  useState,
} from 'react'
import {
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
import { ChevronRightMark, DotMark } from './marks'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

type MenuChecked = boolean | 'indeterminate'
type MenuVariant = 'default' | 'destructive'
type MenubarAlign = 'start' | 'center' | 'end'

interface BarShare {
  openMenuKey: string | null
  openMenu: (menuKey: string) => void
  closeMenus: () => void
}

interface MenuShare {
  isOpen: boolean
  openThisMenu: () => void
  closeMenus: () => void
}

interface SubShare {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
}

interface RadioShare {
  pickedChoice: string
  pickChoice: (choice: string) => void
}

interface PressFace {
  pressed: boolean
}

interface RowFace {
  pressed: boolean
  isInset: boolean
  rowStyle: StyleProp<ViewStyle> | undefined
}

interface ContentPlace {
  align: MenubarAlign
  alignOffset: number
  sideOffset: number
}

type MenuWordsLook = Looks['words'] | Looks['wordsDestructive']

interface MenuWordsProps {
  children: ReactNode
  tone: TextStyle
}

interface CheckMarkProps {
  isShown: boolean
}

interface MenubarProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface MenubarPortalProps {
  children: ReactNode
}

interface MenubarMenuProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MenubarTriggerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MenubarContentProps {
  children: ReactNode
  align?: MenubarAlign
  alignOffset?: number
  sideOffset?: number
  style?: StyleProp<ViewStyle>
}

interface MenubarGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MenubarSeparatorProps {
  style?: StyleProp<ViewStyle>
}

interface MenubarLabelProps {
  children: ReactNode
  inset?: boolean
  style?: StyleProp<TextStyle>
}

interface MenubarItemProps {
  children: ReactNode
  inset?: boolean
  variant?: MenuVariant
  onSelect?: () => void
  style?: StyleProp<ViewStyle>
}

interface MenubarShortcutProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface MenubarCheckboxItemProps {
  children: ReactNode
  checked: MenuChecked
  onCheckedChange?: (next: boolean) => void
  style?: StyleProp<ViewStyle>
}

interface MenubarRadioGroupProps {
  children: ReactNode
  value: string
  onValueChange?: (picked: string) => void
  style?: StyleProp<ViewStyle>
}

interface MenubarRadioItemProps {
  children: ReactNode
  value: string
  style?: StyleProp<ViewStyle>
}

interface MenubarSubProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MenubarSubTriggerProps {
  children: ReactNode
  inset?: boolean
  style?: StyleProp<ViewStyle>
}

interface MenubarSubContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

function MenuWords({ children, tone }: MenuWordsProps) {
  function showWord(node: ReactNode) {
    const isBlank = readIsBlankWord(node)

    if (isBlank) {
      return null
    }

    const isWords = typeof node == 'string'

    if (isWords) {
      return <Text style={tone}>{node}</Text>
    }

    return node
  }

  return Children.map(children, showWord)
}

function MenuCheck({ isShown }: CheckMarkProps) {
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

function RadioMark({ isShown }: CheckMarkProps) {
  const looks = useLooks(describeLooks)
  const isHidden = isShown == false

  if (isHidden) {
    return <View style={looks.markSlot} />
  }

  return (
    <View style={looks.markSlot}>
      <DotMark />
    </View>
  )
}

export function Menubar({ children, style, entrance = 'rise' }: MenubarProps) {
  const looks = useLooks(describeLooks)
  const [openMenuKey, setOpenMenuKey] = useState<string | null>(null)

  function openMenu(menuKey: string) {
    setOpenMenuKey(menuKey)
  }

  function closeMenus() {
    setOpenMenuKey(null)
  }

  const barShare: BarShare = {
    closeMenus,
    openMenu,
    openMenuKey,
  }

  function pickEntranceLook() {
    const isAnyMenuOpen = openMenuKey != null

    if (isAnyMenuOpen) {
      return looks.raised
    }

    return undefined
  }

  return (
    // The open panel hangs below the bar, so it must sit above what follows.
    <Entrance preset={entrance} style={pickEntranceLook()}>
      <sharedBar.Provider value={barShare}>
        <View accessibilityRole="menubar" style={[looks.bar, style]}>
          {children}
        </View>
      </sharedBar.Provider>
    </Entrance>
  )
}

export function MenubarMenu({ children, style }: MenubarMenuProps) {
  const looks = useLooks(describeLooks)
  const bar = useBar()
  const menuKey = useId()
  const isOpen = bar.openMenuKey == menuKey

  function openThisMenu() {
    bar.openMenu(menuKey)
  }

  const menuShare: MenuShare = {
    closeMenus: bar.closeMenus,
    isOpen,
    openThisMenu,
  }

  const menuLook = pickMenuLook(isOpen, style, looks)

  return (
    <sharedMenu.Provider value={menuShare}>
      <View style={menuLook}>{children}</View>
    </sharedMenu.Provider>
  )
}

export function MenubarTrigger({ children, style }: MenubarTriggerProps) {
  const looks = useLooks(describeLooks)
  const menu = useMenu()

  function handleTriggerPress() {
    const isAlreadyOpen = menu.isOpen

    if (isAlreadyOpen) {
      menu.closeMenus()

      return
    }

    menu.openThisMenu()
  }

  function pickTriggerFace({ pressed }: PressFace) {
    if (menu.isOpen || pressed) {
      return [looks.trigger, looks.triggerOpen, style]
    }

    return [looks.trigger, style]
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: menu.isOpen }}
      aria-expanded={menu.isOpen}
      onPress={handleTriggerPress}
      style={pickTriggerFace}
    >
      <MenuWords tone={looks.triggerLabel}>{children}</MenuWords>
    </Pressable>
  )
}

export function MenubarContent({
  children,
  align = 'start',
  alignOffset = contentAlignOffset,
  sideOffset = contentSideOffset,
  style,
}: MenubarContentProps) {
  const looks = useLooks(describeLooks)
  const menu = useMenu()

  const isClosed = menu.isOpen == false

  if (isClosed) {
    return null
  }

  const contentPlace = placeMenuContent({
    align,
    alignOffset,
    sideOffset,
  })

  return (
    <View
      accessibilityRole="menu"
      style={[looks.panel, looks.content, contentPlace, style]}
    >
      {children}
    </View>
  )
}

export function MenubarGroup({ children, style }: MenubarGroupProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.group, style]}>{children}</View>
}

export function MenubarSeparator({ style }: MenubarSeparatorProps) {
  const looks = useLooks(describeLooks)

  return (
    <View
      accessibilityRole="none"
      accessible={false}
      style={[looks.separator, style]}
    />
  )
}

export function MenubarLabel({
  children,
  inset = false,
  style,
}: MenubarLabelProps) {
  const looks = useLooks(describeLooks)
  const labelLook = pickLabelLook(inset, style, looks)

  return <Text style={labelLook}>{children}</Text>
}

export function MenubarItem({
  children,
  inset = false,
  variant = 'default',
  onSelect,
  style,
}: MenubarItemProps) {
  const looks = useLooks(describeLooks)
  const menu = useMenu()
  const wordsLook = pickWordsLook(variant, looks)

  function publishSelect() {
    const isMissingSelect = onSelect == null

    if (isMissingSelect) {
      return
    }

    onSelect()
  }

  function handleRowPress() {
    publishSelect()
    menu.closeMenus()
  }

  function pickRowFace({ pressed }: PressFace) {
    return pickRowLook(
      {
        isInset: inset,
        pressed,
        rowStyle: style,
      },
      looks,
    )
  }

  return (
    <Pressable
      accessibilityRole="menuitem"
      onPress={handleRowPress}
      style={pickRowFace}
    >
      <MenuWords tone={wordsLook}>{children}</MenuWords>
    </Pressable>
  )
}

export function MenubarShortcut({ children, style }: MenubarShortcutProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.shortcut, style]}>{children}</Text>
}

export function MenubarCheckboxItem({
  children,
  checked,
  onCheckedChange,
  style,
}: MenubarCheckboxItemProps) {
  const looks = useLooks(describeLooks)
  const showsCheck = readShowsCheck(checked)
  const accessibilityChecked = pickAccessibilityChecked(checked)

  function handleCheckboxPress() {
    const isMissingChange = onCheckedChange == null

    if (isMissingChange) {
      return
    }

    const nextChecked = pickNextChecked(checked)

    onCheckedChange(nextChecked)
  }

  function pickCheckboxFace({ pressed }: PressFace) {
    return pickRowLook(
      {
        isInset: false,
        pressed,
        rowStyle: style,
      },
      looks,
    )
  }

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: accessibilityChecked }}
      aria-checked={accessibilityChecked}
      onPress={handleCheckboxPress}
      style={pickCheckboxFace}
    >
      <MenuCheck isShown={showsCheck} />

      <MenuWords tone={looks.words}>{children}</MenuWords>
    </Pressable>
  )
}

export function MenubarRadioGroup({
  children,
  value: pickedChoice,
  onValueChange,
  style,
}: MenubarRadioGroupProps) {
  const looks = useLooks(describeLooks)

  function pickChoice(choice: string) {
    const isMissingChange = onValueChange == null

    if (isMissingChange) {
      return
    }

    onValueChange(choice)
  }

  const radioShare: RadioShare = {
    pickChoice,
    pickedChoice,
  }

  return (
    <sharedRadio.Provider value={radioShare}>
      <View accessibilityRole="radiogroup" style={[looks.group, style]}>
        {children}
      </View>
    </sharedRadio.Provider>
  )
}

export function MenubarRadioItem({
  children,
  value: choice,
  style,
}: MenubarRadioItemProps) {
  const looks = useLooks(describeLooks)
  const radio = useRadio()
  const isSelected = radio.pickedChoice == choice

  function handleRadioPress() {
    radio.pickChoice(choice)
  }

  function pickRadioFace({ pressed }: PressFace) {
    return pickRowLook(
      {
        isInset: false,
        pressed,
        rowStyle: style,
      },
      looks,
    )
  }

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected }}
      aria-checked={isSelected}
      onPress={handleRadioPress}
      style={pickRadioFace}
    >
      <RadioMark isShown={isSelected} />

      <MenuWords tone={looks.words}>{children}</MenuWords>
    </Pressable>
  )
}

export function MenubarSub({ children, style }: MenubarSubProps) {
  const looks = useLooks(describeLooks)
  const [isOpen, setIsOpen] = useState(false)

  function changeOpen(nextOpen: boolean) {
    setIsOpen(nextOpen)
  }

  const subShare: SubShare = {
    changeOpen,
    isOpen,
  }

  return (
    <sharedSub.Provider value={subShare}>
      <View style={[looks.sub, style]}>{children}</View>
    </sharedSub.Provider>
  )
}

export function MenubarSubTrigger({
  children,
  inset = false,
  style,
}: MenubarSubTriggerProps) {
  const looks = useLooks(describeLooks)
  const sub = useSub()

  function handleSubTriggerPress() {
    const isAlreadyOpen = sub.isOpen

    if (isAlreadyOpen) {
      sub.changeOpen(false)

      return
    }

    sub.changeOpen(true)
  }

  function pickSubFace({ pressed }: PressFace) {
    return pickRowLook(
      {
        isInset: inset,
        pressed,
        rowStyle: style,
      },
      looks,
    )
  }

  return (
    <Pressable
      accessibilityRole="menuitem"
      accessibilityState={{ expanded: sub.isOpen }}
      aria-expanded={sub.isOpen}
      onPress={handleSubTriggerPress}
      style={pickSubFace}
    >
      <MenuWords tone={looks.words}>{children}</MenuWords>

      <View style={looks.subMark}>
        <ChevronRightMark />
      </View>
    </Pressable>
  )
}

export function MenubarSubContent({ children, style }: MenubarSubContentProps) {
  const looks = useLooks(describeLooks)
  const sub = useSub()

  const isClosed = sub.isOpen == false

  if (isClosed) {
    return null
  }

  return (
    <View
      accessibilityRole="menu"
      style={[looks.panel, looks.subContent, style]}
    >
      {children}
    </View>
  )
}

const contentMinWidth = 192
const subContentMinWidth = 128
const insetStartPadding = 32
const menuBorderWidth = 1
const separatorThickness = 1
const menuCardLayer = 1

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    raised: {
      zIndex: menuCardLayer,
    },
    bar: {
      alignItems: 'stretch',
      backgroundColor: theme.background,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      borderWidth: menuBorderWidth,
      flexDirection: 'row',
      gap: theme.switchInset,
      height: theme.controlHeight,
      padding: theme.switchInset,
    },
    menu: {
      justifyContent: 'center',
      position: 'relative',
    },
    menuOpen: {
      zIndex: menuCardLayer,
    },
    trigger: {
      borderRadius: theme.radiusMedium,
      justifyContent: 'center',
      paddingHorizontal: theme.buttonPaddingExtraSmall,
      paddingVertical: theme.captionGap,
    },
    triggerOpen: {
      backgroundColor: theme.accent,
    },
    triggerLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    panel: {
      backgroundColor: theme.background,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      borderWidth: menuBorderWidth,
      flexDirection: 'column',
      padding: theme.captionGap,
    },
    content: {
      minWidth: contentMinWidth,
      position: 'absolute',
      top: '100%',
      zIndex: menuCardLayer,
    },
    subContent: {
      marginTop: theme.captionGap,
      minWidth: subContentMinWidth,
    },
    group: {
      flexDirection: 'column',
      width: '100%',
    },
    sub: {
      flexDirection: 'column',
      width: '100%',
    },
    row: {
      alignItems: 'center',
      borderRadius: theme.radiusMedium,
      flexDirection: 'row',
      gap: theme.actionGap,
      paddingHorizontal: theme.actionGap,
      paddingVertical: theme.captionGap,
      width: '100%',
    },
    rowPressed: {
      backgroundColor: theme.accent,
    },
    inset: {
      paddingStart: insetStartPadding,
    },
    words: {
      color: theme.foreground,
      flexShrink: 1,
      fontSize: theme.labelSize,
    },
    wordsDestructive: {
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
    shortcut: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      marginStart: 'auto',
    },
    subMark: {
      marginStart: 'auto',
    },
    markSlot: {
      alignItems: 'center',
      height: theme.switchThumb,
      justifyContent: 'center',
      width: theme.switchThumb,
    },
    separator: {
      backgroundColor: theme.border,
      height: separatorThickness,
      width: '100%',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function useBar(): BarShare {
  const bar = useContext(sharedBar)

  const isMissingBar = bar == null

  if (isMissingBar) {
    throw new Error('Menubar parts must sit inside Menubar')
  }

  return bar
}

function useMenu(): MenuShare {
  const menu = useContext(sharedMenu)

  const isMissingMenu = menu == null

  if (isMissingMenu) {
    throw new Error('Menubar parts must sit inside MenubarMenu')
  }

  return menu
}

function useSub(): SubShare {
  const sub = useContext(sharedSub)

  const isMissingSub = sub == null

  if (isMissingSub) {
    throw new Error('Menubar submenu parts must sit inside MenubarSub')
  }

  return sub
}

function useRadio(): RadioShare {
  const radio = useContext(sharedRadio)

  const isMissingRadio = radio == null

  if (isMissingRadio) {
    throw new Error('MenubarRadioItem must sit inside MenubarRadioGroup')
  }

  return radio
}

function pickNextChecked(checked: MenuChecked): boolean {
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

function placeMenuContent(contentPlace: ContentPlace): ViewStyle {
  switch (contentPlace.align) {
    case 'start':
      return {
        alignSelf: 'flex-start',
        marginTop: contentPlace.sideOffset,
        start: contentPlace.alignOffset,
      }

    case 'center':
      return {
        alignSelf: 'center',
        marginTop: contentPlace.sideOffset,
      }

    case 'end':
      return {
        alignSelf: 'flex-end',
        end: contentPlace.alignOffset,
        marginTop: contentPlace.sideOffset,
      }
  }
}

function pickMenuLook(
  isOpen: boolean,
  menuStyle: StyleProp<ViewStyle> | undefined,
  looks: Looks,
) {
  const isMenuOpen = isOpen

  if (isMenuOpen) {
    return [looks.menu, looks.menuOpen, menuStyle]
  }

  return [looks.menu, menuStyle]
}

function pickFlushRowLook(rowFace: RowFace, looks: Looks) {
  const isPressed = rowFace.pressed

  if (isPressed) {
    return [looks.row, looks.rowPressed, rowFace.rowStyle]
  }

  return [looks.row, rowFace.rowStyle]
}

function pickInsetRowLook(rowFace: RowFace, looks: Looks) {
  const isPressed = rowFace.pressed

  if (isPressed) {
    return [looks.row, looks.rowPressed, looks.inset, rowFace.rowStyle]
  }

  return [looks.row, looks.inset, rowFace.rowStyle]
}

function pickRowLook(rowFace: RowFace, looks: Looks) {
  const hasInset = rowFace.isInset

  if (hasInset) {
    return pickInsetRowLook(rowFace, looks)
  }

  return pickFlushRowLook(rowFace, looks)
}

function pickLabelLook(
  isInset: boolean,
  labelStyle: StyleProp<TextStyle> | undefined,
  looks: Looks,
) {
  const hasInset = isInset

  if (hasInset) {
    return [looks.label, looks.inset, labelStyle]
  }

  return [looks.label, labelStyle]
}

function readIsBlankWord(node: ReactNode): boolean {
  const isWords = typeof node == 'string'

  if (isWords) {
    return node.trim() == ''
  }

  return false
}

export function MenubarPortal({ children }: MenubarPortalProps) {
  return children
}
const contentAlignOffset = -4
const contentSideOffset = 8

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedBar = createContext<BarShare | null>(null)
const sharedMenu = createContext<MenuShare | null>(null)
const sharedSub = createContext<SubShare | null>(null)
const sharedRadio = createContext<RadioShare | null>(null)

prepareLooks(describeLooks)
