import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  useWindowDimensions,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { ButtonVariant } from '../../buttons/button/button'
import { useStyles } from '../../design/touchmade'
import { useOwnValue } from '../../hooks/use-own-value'
import { useWords } from '../../hooks/use-words'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import { useMarkStop } from '../../motion/travelling-mark/travelling-mark'
import { FloatingPanel } from '../../overlays/floating-panel/floating-panel'
import {
  describePanelLooks,
  LEAST_MENU_WIDTH,
} from '../../overlays/panel-looks'
import { englishHeaderNavigationWords } from './words'

export interface HeaderNavigationLink {
  name: string
  // The smaller links below it, for the layout "dualTier".
  sublinks?: readonly string[]
}

export interface HeaderNavigationProps {
  closeMenuLabel?: string
  currentCaption?: string
  links: readonly HeaderNavigationLink[]
  // Name of the link the app shows now. Without it the header remembers it.
  value?: string
  defaultValue?: string
  onValueChange?: (linkName: string) => void
  // Name of the smaller link below it, for the layout "dualTier".
  sublink?: string
  defaultSublink?: string
  onSublinkChange?: (sublinkName: string, linkName: string) => void
  menuLabel?: string
  primaryAction: string
  productName: string
  secondaryAction?: string
  onPrimaryPress?: () => void
  onSecondaryPress?: () => void
  layout?: 'simple' | 'dualTier'
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// Which page is current, how much room the header has, and its words.
export function useHeaderNavigation({
  menuLabel,
  closeMenuLabel,
  currentCaption,
  links,
  value,
  defaultValue,
  onValueChange,
  sublink,
  defaultSublink,
  onSublinkChange,
}: HeaderNavigationProps) {
  const words = useWords('headerNavigation', englishHeaderNavigationWords, {
    menu: menuLabel,
    closeMenu: closeMenuLabel,
    currentSection: currentCaption,
  })
  const [currentLinkName, changeLinkName] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [currentSublinkName, setCurrentSublinkName] = useOwnValue(
    sublink,
    defaultSublink,
  )
  const [ownWidth, setOwnWidth] = useState<number | null>(null)
  const headerRef = useRef<ViewInstance | null>(null)
  const window = useWindowDimensions()

  const linkName = currentLinkName ?? links[0]?.name ?? ''
  // The app may show a page that isn't in the menu. Then no link is current.
  const currentLink = links.find(function isCurrent(link) {
    return link.name == linkName
  })
  const sublinkNames = currentLink?.sublinks ?? []
  const sublinkName = currentSublinkName ?? sublinkNames[0]
  // A smaller link of another page is remembered, and the first one shows here.
  const shownSublinkName = pickKnownName(sublinkName, sublinkNames)

  function openLink(nextLinkName: string) {
    setCurrentSublinkName(undefined)
    changeLinkName(nextLinkName)
  }

  function openSublink(nextSublinkName: string) {
    setCurrentSublinkName(nextSublinkName)
    onSublinkChange?.(nextSublinkName, linkName)
  }

  // Before the first picture, or the links would jump into a row of their own.
  useLayoutEffect(function measureHeader() {
    const place = headerRef.current?.getBoundingClientRect()

    if (place != null && place.width > 0) {
      setOwnWidth(place.width)
    }
  }, [])

  function rememberWidth(event: LayoutChangeEvent) {
    setOwnWidth(event.nativeEvent.layout.width)
  }

  return {
    words,
    headerRef,
    rememberWidth,
    // The first picture comes before the header is measured.
    width: ownWidth ?? window.width,
    linkName,
    sublinkNames,
    shownSublinkName,
    openLink,
    openSublink,
  }
}

export interface HeaderAction {
  label: string
  variant: ButtonVariant
  onPress: (() => void) | undefined
}

// The buttons of the header, in the order they stand in.
export function listActions({
  primaryAction,
  onPrimaryPress,
  secondaryAction,
  onSecondaryPress,
}: HeaderNavigationProps): readonly HeaderAction[] {
  const primary: HeaderAction = {
    label: primaryAction,
    variant: 'primary',
    onPress: onPrimaryPress,
  }

  if (secondaryAction == null) {
    return [primary]
  }

  return [
    { label: secondaryAction, variant: 'outline', onPress: onSecondaryPress },
    primary,
  ]
}

interface HeaderLinkButtonProps {
  children: ReactNode
  name: string
  isCurrent: boolean
  onPick: (name: string) => void
  // What the gliding mark shows, when it is more than a plain shape.
  markFace?: ReactNode
  // Drawn in the link itself while the mark does not glide.
  edge?: ReactNode
  style: StyleProp<ViewStyle>
  chosenStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
}

export function HeaderLinkButton({
  children,
  name,
  isCurrent,
  onPick,
  markFace,
  edge,
  style,
  chosenStyle,
  pressedStyle,
}: HeaderLinkButtonProps) {
  const { stopRef, hasOwnMark } = useMarkStop(isCurrent, markFace)

  return (
    <Pressable
      ref={stopRef}
      accessibilityRole="link"
      aria-selected={isCurrent}
      aria-current={isCurrent && 'page'}
      style={function pickLinkLook({ pressed }) {
        return [style, hasOwnMark && chosenStyle, pressed && pressedStyle]
      }}
      onPress={function openThisLink() {
        onPick(name)
      }}
    >
      {hasOwnMark && edge}
      {children}
    </Pressable>
  )
}

interface HeaderMenuFrameProps {
  // The rows, given the way to close the menu after a choice.
  showRows: (closeMenu: () => void) => ReactNode
  // What stands on the button.
  children: ReactNode
  closeMenuLabel: string
  menuLabel: string
  buttonStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
}

// The menu button and the panel it opens.
export function HeaderMenuFrame({
  showRows,
  children,
  closeMenuLabel,
  menuLabel,
  buttonStyle,
  pressedStyle,
}: HeaderMenuFrameProps) {
  const [isOpen, setIsOpen] = useState(false)
  const panelLooks = useStyles(describePanelLooks)
  const buttonRef = useRef<ViewInstance | null>(null)
  let spokenLabel = menuLabel

  if (isOpen) {
    spokenLabel = closeMenuLabel
  }

  function closeMenu() {
    setIsOpen(false)
  }

  return (
    <>
      <Pressable
        ref={buttonRef}
        accessibilityLabel={spokenLabel}
        accessibilityRole="button"
        aria-expanded={isOpen}
        aria-haspopup={pickPopup()}
        hitSlop={MENU_BUTTON_ROOM}
        style={function pickMenuButtonLook({ pressed }) {
          return [buttonStyle, pressed && pressedStyle]
        }}
        onPress={function toggleMenu() {
          setIsOpen(isOpen == false)
        }}
      >
        {children}
      </Pressable>

      <FloatingPanel
        align="end"
        anchorRef={buttonRef}
        canShrink
        isOpen={isOpen}
        keys="menu"
        label={menuLabel}
        leastWidth={LEAST_MENU_WIDTH}
        role="menu"
        scrolls
        style={panelLooks.rows}
        onClose={closeMenu}
      >
        {showRows(closeMenu)}
      </FloatingPanel>
    </>
  )
}

function pickPopup() {
  if (Platform.OS == 'web') {
    return 'menu'
  }

  return undefined
}

function pickKnownName(
  name: string | undefined,
  knownNames: readonly string[],
): string | undefined {
  if (name != null && knownNames.includes(name)) {
    return name
  }

  return knownNames[0]
}

// With this the button is 48 high for a finger.
const MENU_BUTTON_ROOM = 8
