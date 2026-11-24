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

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

const contentMinWidth = 192
const subContentMinWidth = 128
const insetStartPadding = 32
const menuBorderWidth = 1
const separatorThickness = 1
const menuCardLayer = 1
const contentAlignOffset = -4
const contentSideOffset = 8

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

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedBar = createContext<BarShare | null>(null)
const sharedMenu = createContext<MenuShare | null>(null)
const sharedSub = createContext<SubShare | null>(null)
const sharedRadio = createContext<RadioShare | null>(null)

const looks = StyleSheet.create({
  bar: {
    alignItems: 'stretch',
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: menuBorderWidth,
    flexDirection: 'row',
    gap: theme.actionGap,
    height: theme.controlHeight,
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
    color: theme.foreground,
    fontSize: theme.labelSize,
    marginStart: 'auto',
  },
  mark: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    lineHeight: theme.labelSize,
    textAlign: 'center',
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

type MenuWordsLook =
  | (typeof looks)['words']
  | (typeof looks)['wordsDestructive']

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

function pickWordsLook(variant: MenuVariant): MenuWordsLook {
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
) {
  const isMenuOpen = isOpen

  if (isMenuOpen) {
    return [looks.menu, looks.menuOpen, menuStyle]
  }

  return [looks.menu, menuStyle]
}

function pickTriggerLook(
  isOpen: boolean,
  pressed: boolean,
  triggerStyle: StyleProp<ViewStyle> | undefined,
) {
  const isShownOpen = isOpen

  if (isShownOpen) {
    return [looks.trigger, looks.triggerOpen, triggerStyle]
  }

  const isPressed = pressed

  if (isPressed) {
    return [looks.trigger, looks.triggerOpen, triggerStyle]
  }

  return [looks.trigger, triggerStyle]
}

function pickFlushRowLook(rowFace: RowFace) {
  const isPressed = rowFace.pressed

  if (isPressed) {
    return [looks.row, looks.rowPressed, rowFace.rowStyle]
  }

  return [looks.row, rowFace.rowStyle]
}

function pickInsetRowLook(rowFace: RowFace) {
  const isPressed = rowFace.pressed

  if (isPressed) {
    return [looks.row, looks.rowPressed, looks.inset, rowFace.rowStyle]
  }

  return [looks.row, looks.inset, rowFace.rowStyle]
}

function pickRowLook(rowFace: RowFace) {
  const hasInset = rowFace.isInset

  if (hasInset) {
    return pickInsetRowLook(rowFace)
  }

  return pickFlushRowLook(rowFace)
}

function pickLabelLook(
  isInset: boolean,
  labelStyle: StyleProp<TextStyle> | undefined,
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

interface MenuWordsProps {
  children: ReactNode
  tone: TextStyle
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

interface CheckMarkProps {
  isShown: boolean
}

function CheckMark({ isShown }: CheckMarkProps) {
  const isHidden = isShown == false

  if (isHidden) {
    return <View style={looks.markSlot} />
  }

  return (
    <View style={looks.markSlot}>
      <Text accessible={false} style={looks.mark}>
        ✓
      </Text>
    </View>
  )
}

function RadioMark({ isShown }: CheckMarkProps) {
  const isHidden = isShown == false

  if (isHidden) {
    return <View style={looks.markSlot} />
  }

  return (
    <View style={looks.markSlot}>
      <Text accessible={false} style={looks.mark}>
        ●
      </Text>
    </View>
  )
}

interface MenubarProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Menubar({ children, style, entrance = 'rise' }: MenubarProps) {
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

  return (
    <Entrance preset={entrance}>
      <sharedBar.Provider value={barShare}>
        <View accessibilityRole="menubar" style={[looks.bar, style]}>
          {children}
        </View>
      </sharedBar.Provider>
    </Entrance>
  )
}

interface MenubarPortalProps {
  children: ReactNode
}

export function MenubarPortal({ children }: MenubarPortalProps) {
  return children
}

interface MenubarMenuProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MenubarMenu({ children, style }: MenubarMenuProps) {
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

  const menuLook = pickMenuLook(isOpen, style)

  return (
    <sharedMenu.Provider value={menuShare}>
      <View style={menuLook}>{children}</View>
    </sharedMenu.Provider>
  )
}

interface MenubarTriggerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MenubarTrigger({ children, style }: MenubarTriggerProps) {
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
    return pickTriggerLook(menu.isOpen, pressed, style)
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

interface MenubarContentProps {
  children: ReactNode
  align?: MenubarAlign
  alignOffset?: number
  sideOffset?: number
  style?: StyleProp<ViewStyle>
}

export function MenubarContent({
  children,
  align = 'start',
  alignOffset = contentAlignOffset,
  sideOffset = contentSideOffset,
  style,
}: MenubarContentProps) {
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

interface MenubarGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MenubarGroup({ children, style }: MenubarGroupProps) {
  return <View style={[looks.group, style]}>{children}</View>
}

interface MenubarSeparatorProps {
  style?: StyleProp<ViewStyle>
}

export function MenubarSeparator({ style }: MenubarSeparatorProps) {
  return (
    <View
      accessibilityRole="none"
      accessible={false}
      style={[looks.separator, style]}
    />
  )
}

interface MenubarLabelProps {
  children: ReactNode
  inset?: boolean
  style?: StyleProp<TextStyle>
}

export function MenubarLabel({
  children,
  inset = false,
  style,
}: MenubarLabelProps) {
  const labelLook = pickLabelLook(inset, style)

  return <Text style={labelLook}>{children}</Text>
}

interface MenubarItemProps {
  children: ReactNode
  inset?: boolean
  variant?: MenuVariant
  onSelect?: () => void
  style?: StyleProp<ViewStyle>
}

export function MenubarItem({
  children,
  inset = false,
  variant = 'default',
  onSelect,
  style,
}: MenubarItemProps) {
  const menu = useMenu()
  const wordsLook = pickWordsLook(variant)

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
    return pickRowLook({
      isInset: inset,
      pressed,
      rowStyle: style,
    })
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

interface MenubarShortcutProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function MenubarShortcut({ children, style }: MenubarShortcutProps) {
  return <Text style={[looks.shortcut, style]}>{children}</Text>
}

interface MenubarCheckboxItemProps {
  children: ReactNode
  checked: MenuChecked
  onCheckedChange?: (next: boolean) => void
  style?: StyleProp<ViewStyle>
}

export function MenubarCheckboxItem({
  children,
  checked,
  onCheckedChange,
  style,
}: MenubarCheckboxItemProps) {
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
    return pickRowLook({
      isInset: false,
      pressed,
      rowStyle: style,
    })
  }

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: accessibilityChecked }}
      aria-checked={accessibilityChecked}
      onPress={handleCheckboxPress}
      style={pickCheckboxFace}
    >
      <CheckMark isShown={showsCheck} />

      <MenuWords tone={looks.words}>{children}</MenuWords>
    </Pressable>
  )
}

interface MenubarRadioGroupProps {
  children: ReactNode
  value: string
  onValueChange?: (picked: string) => void
  style?: StyleProp<ViewStyle>
}

export function MenubarRadioGroup({
  children,
  value: pickedChoice,
  onValueChange,
  style,
}: MenubarRadioGroupProps) {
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

interface MenubarRadioItemProps {
  children: ReactNode
  value: string
  style?: StyleProp<ViewStyle>
}

export function MenubarRadioItem({
  children,
  value: choice,
  style,
}: MenubarRadioItemProps) {
  const radio = useRadio()
  const isSelected = radio.pickedChoice == choice

  function handleRadioPress() {
    radio.pickChoice(choice)
  }

  function pickRadioFace({ pressed }: PressFace) {
    return pickRowLook({
      isInset: false,
      pressed,
      rowStyle: style,
    })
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

interface MenubarSubProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MenubarSub({ children, style }: MenubarSubProps) {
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

interface MenubarSubTriggerProps {
  children: ReactNode
  inset?: boolean
  style?: StyleProp<ViewStyle>
}

export function MenubarSubTrigger({
  children,
  inset = false,
  style,
}: MenubarSubTriggerProps) {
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
    return pickRowLook({
      isInset: inset,
      pressed,
      rowStyle: style,
    })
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

      <Text accessible={false} style={looks.subMark}>
        ›
      </Text>
    </Pressable>
  )
}

interface MenubarSubContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MenubarSubContent({ children, style }: MenubarSubContentProps) {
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
