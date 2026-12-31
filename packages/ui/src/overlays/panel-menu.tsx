import { createContext, type ReactNode, useContext } from 'react'
import {
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import { useDesign, useStyles } from '../design/design-provider'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useOwnValue } from '../hooks/use-own-value'
import { CheckMark } from '../icons/check-mark'
import { ChevronRightMark, DotMark } from '../icons/marks'
import { Text } from '../words-and-labels/text/text'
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
  const styles = useStyles(describePanelLooks)

  return (
    <View role="group" style={[styles.group, style]}>
      {children}
    </View>
  )
}

export function MenuLabel({ children, inset = false, style }: MenuLabelProps) {
  const styles = useStyles(describePanelLooks)

  return (
    <Text style={[styles.label, inset && styles.inset, style]}>{children}</Text>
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
  const styles = useStyles(describePanelLooks)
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
      <PanelWords style={variant == 'destructive' && styles.wordsDestructive}>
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
  const styles = useStyles(describePanelLooks)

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
      <View style={styles.markSlot}>{checked != false && <CheckMark />}</View>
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
  const [currentChoice, pickChoice] = useOwnValue(value, null, onValueChange)

  return (
    <SharedChoice value={{ shownChoice: currentChoice, pickChoice }}>
      <MenuGroup style={style}>{children}</MenuGroup>
    </SharedChoice>
  )
}

export function MenuRadioItem({
  value,
  children,
  disabled = false,
  style,
}: MenuRadioItemProps) {
  const styles = useStyles(describePanelLooks)
  const choice = useContext(SharedChoice)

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
      <View style={styles.markSlot}>{isChosen && <DotMark />}</View>
      <PanelWords>{children}</PanelWords>
    </PanelRow>
  )
}

export function MenuSeparator({ style }: MenuSeparatorProps) {
  const styles = useStyles(describePanelLooks)

  return (
    <View
      accessible={false}
      role="separator"
      style={[styles.separator, style]}
    />
  )
}

export function MenuShortcut({ children, style }: MenuShortcutProps) {
  const styles = useStyles(describePanelLooks)

  return <Text style={[styles.endNote, style]}>{children}</Text>
}

export function MenuSub({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  style,
}: MenuSubProps) {
  const styles = useStyles(describePanelLooks)
  const submenu = useControlledOpen(open, defaultOpen, onOpenChange)

  return (
    <SharedSubmenu value={submenu}>
      <View style={[styles.group, style]}>{children}</View>
    </SharedSubmenu>
  )
}

export function MenuSubTrigger({
  children,
  inset = false,
  style,
}: MenuSubTriggerProps) {
  const styles = useStyles(describePanelLooks)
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
      <View style={[styles.endMark, submenu.isOpen && styles.endMarkOpen]}>
        <ChevronRightMark color={design.mutedForeground} />
      </View>
    </PanelRow>
  )
}

export function MenuSubContent({ children, style }: MenuSubContentProps) {
  const styles = useStyles(describePanelLooks)
  const submenu = useSubmenu()

  if (submenu.isOpen == false) {
    return null
  }

  return (
    <View accessibilityRole="menu" style={[styles.submenu, style]}>
      {children}
    </View>
  )
}

function useSubmenu(): OpenSubmenu {
  const submenu = useContext(SharedSubmenu)

  if (submenu == null) {
    throw new Error('The parts of a submenu must sit inside it')
  }

  return submenu
}

function useCloseMenu(): () => void {
  const closeMenu = useContext(SharedCloseMenu)

  if (closeMenu == null) {
    throw new Error('A menu item must sit inside its menu')
  }

  return closeMenu
}

const SharedSubmenu = createContext<OpenSubmenu | null>(null)
const SharedChoice = createContext<MenuChoice | null>(null)
export const SharedCloseMenu = createContext<(() => void) | null>(null)
