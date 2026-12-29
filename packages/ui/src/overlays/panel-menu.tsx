import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import { useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { CheckMark } from '../icons/check-mark'
import { ChevronRightMark, DotMark } from '../icons/marks'
import { describePanelLooks } from './panel-looks'
import { PanelRow, PanelWords } from './panel-row'

type MenuChecked = boolean | 'indeterminate'

interface OpenSubmenu {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
}

interface MenuChoice {
  shownChoice: string | null
  pickChoice: (choice: string) => void
}

interface MenuGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MenuLabelProps {
  children: ReactNode
  inset?: boolean
  style?: StyleProp<TextStyle>
}

interface MenuItemProps {
  children: ReactNode
  inset?: boolean
  variant?: 'default' | 'destructive'
  disabled?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface MenuCheckboxItemProps {
  children: ReactNode
  checked?: MenuChecked
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface MenuRadioGroupProps {
  value?: string
  onValueChange?: (selected: string) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MenuRadioItemProps {
  value: string
  children: ReactNode
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface MenuSeparatorProps {
  style?: StyleProp<ViewStyle>
}

interface MenuShortcutProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface MenuSubProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MenuSubTriggerProps {
  children: ReactNode
  inset?: boolean
  style?: StyleProp<ViewStyle>
}

interface MenuSubContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

// The rows of the dropdown menu, the context menu and the menubar are the same.
export function MenuGroup({ children, style }: MenuGroupProps) {
  const looks = useLooks(describePanelLooks)

  return (
    <View role="group" style={[looks.group, style]}>
      {children}
    </View>
  )
}

export function MenuLabel({ children, inset = false, style }: MenuLabelProps) {
  const looks = useLooks(describePanelLooks)

  return (
    <Text style={[looks.label, inset && looks.inset, style]}>{children}</Text>
  )
}

export function MenuItem({
  children,
  inset = false,
  variant = 'default',
  disabled = false,
  onPress,
  style,
}: MenuItemProps) {
  const looks = useLooks(describePanelLooks)
  const closeMenu = useCloseMenu()

  function chooseItem() {
    onPress?.()
    closeMenu()
  }

  return (
    <PanelRow
      disabled={disabled}
      isInset={inset}
      onPress={chooseItem}
      role="menuitem"
      style={style}
    >
      <PanelWords style={variant == 'destructive' && looks.wordsDestructive}>
        {children}
      </PanelWords>
    </PanelRow>
  )
}

export function MenuCheckboxItem({
  children,
  checked = false,
  onCheckedChange,
  disabled = false,
  style,
}: MenuCheckboxItemProps) {
  const looks = useLooks(describePanelLooks)

  function toggleItem() {
    onCheckedChange?.(checked != true)
  }

  return (
    <PanelRow
      disabled={disabled}
      isChosen={readShownCheck(checked)}
      onPress={toggleItem}
      role="menuitemcheckbox"
      style={style}
    >
      <View style={looks.markSlot}>{checked != false && <CheckMark />}</View>
      <PanelWords>{children}</PanelWords>
    </PanelRow>
  )
}

function readShownCheck(checked: MenuChecked): boolean | 'mixed' {
  if (checked == 'indeterminate') {
    return 'mixed'
  }

  return checked
}

export function MenuRadioGroup({
  value,
  onValueChange,
  children,
  style,
}: MenuRadioGroupProps) {
  const [storedChoice, setStoredChoice] = useState<string | null>(null)

  function pickChoice(choice: string) {
    setStoredChoice(choice)
    onValueChange?.(choice)
  }

  return (
    <sharedChoice.Provider
      value={{ shownChoice: value ?? storedChoice, pickChoice }}
    >
      <MenuGroup style={style}>{children}</MenuGroup>
    </sharedChoice.Provider>
  )
}

export function MenuRadioItem({
  value,
  children,
  disabled = false,
  style,
}: MenuRadioItemProps) {
  const looks = useLooks(describePanelLooks)
  const choice = useContext(sharedChoice)

  if (choice == null) {
    throw new Error('A radio item of a menu must sit inside its radio group')
  }

  const isChosen = choice.shownChoice == value

  return (
    <PanelRow
      disabled={disabled}
      isChosen={isChosen}
      onPress={function pickThis() {
        choice.pickChoice(value)
      }}
      role="menuitemradio"
      style={style}
    >
      <View style={looks.markSlot}>{isChosen && <DotMark />}</View>
      <PanelWords>{children}</PanelWords>
    </PanelRow>
  )
}

export function MenuSeparator({ style }: MenuSeparatorProps) {
  const looks = useLooks(describePanelLooks)

  return (
    <View
      accessible={false}
      role="separator"
      style={[looks.separator, style]}
    />
  )
}

export function MenuShortcut({ children, style }: MenuShortcutProps) {
  const looks = useLooks(describePanelLooks)

  return <Text style={[looks.endNote, style]}>{children}</Text>
}

export function MenuSub({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  style,
}: MenuSubProps) {
  const looks = useLooks(describePanelLooks)
  const submenu = useControlledOpen(open, defaultOpen, onOpenChange)

  return (
    <sharedSubmenu.Provider value={submenu}>
      <View style={[looks.group, style]}>{children}</View>
    </sharedSubmenu.Provider>
  )
}

export function MenuSubTrigger({
  children,
  inset = false,
  style,
}: MenuSubTriggerProps) {
  const looks = useLooks(describePanelLooks)
  const design = useDesign()
  const submenu = useSubmenu()

  return (
    <PanelRow
      isExpanded={submenu.isOpen}
      isInset={inset}
      onPress={function toggleSubmenu() {
        submenu.changeOpen(submenu.isOpen == false)
      }}
      role="menuitem"
      style={style}
    >
      <PanelWords>{children}</PanelWords>
      <View style={[looks.endMark, submenu.isOpen && looks.endMarkOpen]}>
        <ChevronRightMark color={design.mutedForeground} />
      </View>
    </PanelRow>
  )
}

export function MenuSubContent({ children, style }: MenuSubContentProps) {
  const looks = useLooks(describePanelLooks)
  const submenu = useSubmenu()

  if (submenu.isOpen == false) {
    return null
  }

  return (
    <View accessibilityRole="menu" style={[looks.submenu, style]}>
      {children}
    </View>
  )
}

function useSubmenu(): OpenSubmenu {
  const submenu = useContext(sharedSubmenu)

  if (submenu == null) {
    throw new Error('The parts of a submenu must sit inside it')
  }

  return submenu
}

function useCloseMenu(): () => void {
  const closeMenu = useContext(sharedCloseMenu)

  if (closeMenu == null) {
    throw new Error('A menu item must sit inside its menu')
  }

  return closeMenu
}

const sharedSubmenu = createContext<OpenSubmenu | null>(null)
const sharedChoice = createContext<MenuChoice | null>(null)
export const sharedCloseMenu = createContext<(() => void) | null>(null)
