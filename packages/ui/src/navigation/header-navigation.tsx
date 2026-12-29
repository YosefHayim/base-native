// Follows the open source component of Untitled UI under the MIT License.
// Copyright (c) 2025 Untitled UI. Keep this note and the full license with it:
// https://github.com/touchmade/touchmade/blob/main/packages/ui/licenses/untitled-ui.txt
import { type ComponentRef, type ReactNode, useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  Modal,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import { Button, type ButtonVariant } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { nameWithChoice } from '../design/spoken-name'
import { Text } from '../design/text'
import { readStatusBarHeight } from '../device/status-bar-height'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { TravellingMarkRoom, useMarkStop } from '../motion/travelling-mark'
import { useModalRoom } from '../overlays/modal-room'

interface HeaderNavigationLink {
  name: string
  sublinks: readonly string[]
}

type HeaderNavigationLayout = 'simple' | 'dualTier'

interface HeaderNavigationProps {
  closeMenuLabel: string
  currentCaption: string
  links: readonly HeaderNavigationLink[]
  // Name of the link the app shows now. Without it the header remembers it.
  value?: string
  defaultValue?: string
  onValueChange?: (linkName: string) => void
  // Name of the smaller link below it, for the layout "dualTier".
  sublink?: string
  defaultSublink?: string
  onSublinkChange?: (sublinkName: string, linkName: string) => void
  menuLabel: string
  primaryAction: string
  productName: string
  secondaryAction?: string
  onPrimaryPress?: () => void
  onSecondaryPress?: () => void
  layout: HeaderNavigationLayout
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface HeaderNavigationAction {
  label: string
  variant: ButtonVariant
  onPress: (() => void) | undefined
}

interface HeaderNavigationMenuPlace {
  top: number
  left: number
}

interface HeaderNavigationActionsProps {
  actions: readonly HeaderNavigationAction[]
  menuLabel: string
  onOpenMenu: (place: HeaderNavigationMenuPlace) => void
}

interface HeaderNavigationLinkPlateProps {
  isCurrent: boolean
  name: string
  onPick: (nextName: string) => void
  role: 'link' | 'menuitem'
  tone?: 'strong' | 'soft'
}

interface HeaderNavigationSecondTierProps {
  onPick: (nextName: string) => void
  shownSublinkName: string | null
  sublinks: readonly string[]
  tier: HeaderNavigationLayout
}

interface HeaderNavigationMenuProps {
  actions: readonly HeaderNavigationAction[]
  closeMenuLabel: string
  currentName: string
  links: readonly HeaderNavigationLink[]
  onDismiss: () => void
  onPick: (nextName: string) => void
  place: HeaderNavigationMenuPlace | null
}

function HeaderNavigationLinkPlate({
  isCurrent,
  name,
  onPick,
  role,
  tone = 'strong',
}: HeaderNavigationLinkPlateProps) {
  const looks = useLooks(describeLooks)
  const isSoft = tone == 'soft'
  let nameOnPlate: ReactNode = null

  // The soft plate leaves the words as they are.
  if (isSoft == false) {
    nameOnPlate = (
      <View style={looks.link}>
        <Text style={[looks.linkLabel, looks.currentPlateLabel]}>{name}</Text>
      </View>
    )
  }

  const { stopRef, hasOwnMark } = useMarkStop(isCurrent, nameOnPlate)

  function handleLinkPress() {
    onPick(name)
  }

  function pickFaceLook({ pressed }: PressableStateCallbackType) {
    if (isSoft && hasOwnMark) {
      return [looks.link, looks.softCurrentPlate]
    }

    // Its plate is still on its way here.
    if (isCurrent && hasOwnMark == false) {
      return looks.link
    }

    const isPressed = pressed

    if (isPressed) {
      return pickPressedLinkLook(hasOwnMark, looks)
    }

    return pickRestingLinkLook(hasOwnMark, looks)
  }

  function pickNameLook() {
    if (isSoft) {
      return [looks.linkLabel, looks.restingPlateLabel]
    }

    return pickLinkLabelLook(hasOwnMark, looks)
  }

  const labelLook = pickNameLook()

  return (
    <Pressable
      accessibilityRole={role}
      accessibilityState={{ selected: isCurrent }}
      onPress={handleLinkPress}
      ref={stopRef}
      style={pickFaceLook}
    >
      <Text style={labelLook}>{name}</Text>
    </Pressable>
  )
}

function HeaderNavigationActions({
  actions,
  menuLabel,
  onOpenMenu,
}: HeaderNavigationActionsProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const menuButtonRef = useRef<ComponentRef<typeof View>>(null)
  const viewport = useWindowDimensions()

  function openBelowButton(
    left: number,
    top: number,
    width: number,
    height: number,
  ) {
    const alignedLeft = left + width - menuMinWidth
    const furthestLeft = viewport.width - menuMinWidth - design.actionGap
    const keptLeft = Math.min(alignedLeft, furthestLeft)

    // measureInWindow gives the physical left edge, as in DropdownMenu.
    onOpenMenu({
      top: top + height + design.captionGap,
      left: Math.max(keptLeft, design.actionGap),
    })
  }

  function handleMenuPress() {
    if (menuButtonRef.current != null) {
      menuButtonRef.current.measureInWindow(openBelowButton)
    }
  }

  function showAction(action: HeaderNavigationAction) {
    function handleActionPress() {
      if (action.onPress != null) {
        action.onPress()
      }
    }

    return (
      <Button
        key={action.label}
        label={action.label}
        onPress={handleActionPress}
        size="sm"
        variant={action.variant}
      />
    )
  }

  return (
    <View style={looks.actions}>
      {actions.map(showAction)}

      <View ref={menuButtonRef} collapsable={false}>
        <Button
          label={menuLabel}
          onPress={handleMenuPress}
          size="sm"
          variant="outline"
        />
      </View>
    </View>
  )
}

function HeaderNavigationSecondTier({
  onPick,
  shownSublinkName,
  sublinks,
  tier,
}: HeaderNavigationSecondTierProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const isSimple = tier == 'simple'

  if (isSimple) {
    return null
  }

  const isThereNoSublink = sublinks.length == 0

  if (isThereNoSublink) {
    return null
  }

  function showSublink(sublinkName: string) {
    const isCurrent = sublinkName == shownSublinkName

    return (
      <HeaderNavigationLinkPlate
        key={sublinkName}
        isCurrent={isCurrent}
        name={sublinkName}
        onPick={onPick}
        role="link"
        tone="soft"
      />
    )
  }

  return (
    <TravellingMarkRoom
      markStyle={looks.softCurrentPlate}
      radius={design.radiusMedium}
      style={looks.secondTier}
    >
      {sublinks.map(showSublink)}
    </TravellingMarkRoom>
  )
}

function HeaderNavigationMenu({
  actions,
  closeMenuLabel,
  currentName,
  links,
  onDismiss,
  onPick,
  place,
}: HeaderNavigationMenuProps) {
  const looks = useLooks(describeLooks)
  const room = useModalRoom()
  const isClosed = place == null

  if (isClosed) {
    return null
  }

  const menuPlace = { ...place }

  if (room.coversBars) {
    menuPlace.top = place.top + readStatusBarHeight()
  }

  function showMenuLink(link: HeaderNavigationLink) {
    const isCurrent = link.name == currentName

    return (
      <HeaderNavigationLinkPlate
        key={link.name}
        isCurrent={isCurrent}
        name={link.name}
        onPick={onPick}
        role="menuitem"
      />
    )
  }

  function showMenuAction(action: HeaderNavigationAction) {
    function handleActionPress() {
      onDismiss()

      if (action.onPress != null) {
        action.onPress()
      }
    }

    return (
      <Button
        key={action.label}
        label={action.label}
        onPress={handleActionPress}
        size="sm"
        variant={action.variant}
      />
    )
  }

  return (
    <Modal
      animationType="fade"
      navigationBarTranslucent={room.coversBars}
      onRequestClose={onDismiss}
      statusBarTranslucent={room.coversBars}
      transparent
      visible
    >
      <View style={looks.menuFill}>
        <View style={looks.scrim}>
          <Pressable
            accessibilityLabel={closeMenuLabel}
            accessibilityRole="button"
            onPress={onDismiss}
            style={looks.scrimPress}
          />
        </View>

        <View
          accessibilityRole="menu"
          accessibilityViewIsModal
          style={[looks.menuCard, menuPlace]}
        >
          {links.map(showMenuLink)}
          {actions.map(showMenuAction)}
        </View>
      </View>
    </Modal>
  )
}

export function HeaderNavigation({
  closeMenuLabel,
  currentCaption,
  links,
  value,
  defaultValue,
  onValueChange,
  sublink,
  defaultSublink,
  onSublinkChange,
  menuLabel,
  primaryAction,
  productName,
  secondaryAction,
  onPrimaryPress,
  onSecondaryPress,
  layout,
  style,
  entrance,
}: HeaderNavigationProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const firstLinkName = readFirstLinkName(links)

  const [storedName, setStoredName] = useState(defaultValue ?? firstLinkName)
  const [storedSublink, setStoredSublink] = useState(defaultSublink)
  const [menuPlace, setMenuPlace] = useState<HeaderNavigationMenuPlace | null>(
    null,
  )
  const [headerWidth, setHeaderWidth] = useState(0)

  // The width is zero until the header has been measured.
  const isNarrow = headerWidth > 0 && headerWidth < NARROW_HEADER_WIDTH

  const currentName = value ?? storedName
  const sublinks = readSublinks(links, currentName)
  const shownSublinkName = readShownSublinkName(
    sublinks,
    sublink ?? storedSublink,
  )

  function measureHeader(event: LayoutChangeEvent) {
    setHeaderWidth(event.nativeEvent.layout.width)
  }

  function listHeaderActions() {
    const headerActions: HeaderNavigationAction[] = []

    if (secondaryAction != null) {
      headerActions.push({
        label: secondaryAction,
        variant: 'outline',
        onPress: onSecondaryPress,
      })
    }

    headerActions.push({
      label: primaryAction,
      variant: 'primary',
      onPress: onPrimaryPress,
    })

    return headerActions
  }

  function closeMenu() {
    setMenuPlace(null)
  }

  function openMenu(place: HeaderNavigationMenuPlace) {
    setMenuPlace(place)
  }

  function pickLink(nextName: string) {
    setStoredName(nextName)
    closeMenu()
    onValueChange?.(nextName)
  }

  function pickSublink(nextName: string) {
    setStoredSublink(nextName)
    onSublinkChange?.(nextName, currentName)
  }

  function showLink(link: HeaderNavigationLink) {
    const isCurrent = link.name == currentName

    return (
      <HeaderNavigationLinkPlate
        key={link.name}
        isCurrent={isCurrent}
        name={link.name}
        onPick={pickLink}
        role="link"
      />
    )
  }

  const headerActions = listHeaderActions()
  let barActions = headerActions
  let menuActions: HeaderNavigationAction[] = []
  let brandLook: StyleProp<ViewStyle> = looks.brand
  let linksLook: StyleProp<ViewStyle> = looks.links

  // A narrow header keeps only the menu button beside the name.
  if (isNarrow) {
    barActions = []
    menuActions = headerActions
    brandLook = [looks.brand, looks.brandNarrow]
    linksLook = [looks.links, looks.linksNarrow]
  }

  const linkRow = (
    <TravellingMarkRoom
      inFront={true}
      key="links"
      markStyle={looks.currentPlate}
      radius={design.radiusMedium}
      style={linksLook}
    >
      {links.map(showLink)}
    </TravellingMarkRoom>
  )
  const actionRow = (
    <HeaderNavigationActions
      key="actions"
      actions={barActions}
      menuLabel={menuLabel}
      onOpenMenu={openMenu}
    />
  )
  let barRows = [linkRow, actionRow]

  if (isNarrow) {
    barRows = [actionRow, linkRow]
  }

  return (
    <Entrance preset={entrance} style={[looks.entrance, style]}>
      <View style={looks.header} onLayout={measureHeader}>
        <View style={looks.bar}>
          <View style={brandLook}>
            <Text style={looks.productName}>{productName}</Text>

            <Text
              accessibilityLabel={nameWithChoice(currentCaption, currentName)}
              accessibilityLiveRegion="polite"
              style={looks.currentCaption}
            >
              {currentName}
            </Text>
          </View>

          {barRows}
        </View>

        <HeaderNavigationSecondTier
          // Another link brings other sublinks, and nothing glides between them.
          key={currentName}
          onPick={pickSublink}
          shownSublinkName={shownSublinkName}
          sublinks={sublinks}
          tier={layout}
        />

        <HeaderNavigationMenu
          actions={menuActions}
          closeMenuLabel={closeMenuLabel}
          currentName={currentName}
          links={links}
          onDismiss={closeMenu}
          onPick={pickLink}
          place={menuPlace}
        />
      </View>
    </Entrance>
  )
}

const NARROW_HEADER_WIDTH = 520
const lineWidth = 1
const headerBarMinHeight = 64
const menuMinWidth = 220

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    entrance: {
      width: '100%',
    },
    header: {
      width: '100%',
      backgroundColor: design.background,
      borderBottomWidth: lineWidth,
      borderBottomColor: design.border,
    },
    bar: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: design.actionGap,
      rowGap: design.buttonPaddingSmall,
      minHeight: headerBarMinHeight,
      padding: design.dialogGap,
    },
    brand: {
      flexDirection: 'column',
      flexShrink: 0,
      gap: design.captionGap,
      // With the bar's own gap this leaves 24 between the name and the links.
      marginEnd: design.dialogGap,
    },
    brandNarrow: {
      flexGrow: 1,
      marginEnd: 0,
    },
    linksNarrow: {
      width: '100%',
    },
    productName: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    currentCaption: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    links: {
      flexDirection: 'row',
      flexGrow: 1,
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: design.captionGap,
    },
    actions: {
      marginStart: 'auto',
      flexDirection: 'row',
      flexShrink: 0,
      alignItems: 'center',
      gap: design.actionGap,
    },
    link: {
      alignItems: 'center',
      justifyContent: 'center',
      height: design.controlHeightSmall,
      paddingHorizontal: design.buttonPaddingSmall,
      borderRadius: design.radiusMedium,
    },
    currentPlate: {
      backgroundColor: design.primary,
    },
    currentPlatePressed: {
      backgroundColor: design.primaryPressed,
    },
    softCurrentPlate: {
      backgroundColor: design.secondary,
    },
    restingPlate: {
      backgroundColor: design.transparent,
    },
    restingPlatePressed: {
      backgroundColor: design.secondaryPressed,
    },
    linkLabel: {
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    currentPlateLabel: {
      color: design.primaryForeground,
    },
    restingPlateLabel: {
      color: design.foreground,
    },
    secondTier: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: design.captionGap,
      paddingHorizontal: design.dialogGap,
      paddingVertical: design.actionGap,
      borderTopWidth: lineWidth,
      borderTopColor: design.border,
    },
    menuFill: {
      flex: 1,
    },
    scrim: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.scrim,
    },
    scrimPress: {
      flex: 1,
    },
    menuCard: {
      position: 'absolute',
      width: menuMinWidth,
      gap: design.captionGap,
      padding: design.actionGap,
      borderRadius: design.radiusLarge,
      borderWidth: lineWidth,
      borderColor: design.border,
      backgroundColor: design.card,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function readFirstLinkName(links: readonly HeaderNavigationLink[]): string {
  const firstLink = links[0]

  const isFirstMissing = firstLink == null

  if (isFirstMissing) {
    throw new Error('Header navigation needs at least one link')
  }

  return firstLink.name
}

function readFirstSublinkName(sublinks: readonly string[]): string | null {
  const firstName = sublinks[0]

  const isMissing = firstName == null

  if (isMissing) {
    return null
  }

  return firstName
}

// The app may show a page that isn't in the menu. Then no link is current.
function readSublinks(
  links: readonly HeaderNavigationLink[],
  currentName: string,
): readonly string[] {
  function hasCurrentName(link: HeaderNavigationLink) {
    const isCurrent = link.name == currentName

    return isCurrent
  }

  const currentLink = links.find(hasCurrentName)

  const isMissing = currentLink == null

  if (isMissing) {
    return []
  }

  return currentLink.sublinks
}

function readShownSublinkName(
  sublinks: readonly string[],
  pickedName: string | undefined,
): string | null {
  const isPickedMissing = pickedName == null

  if (isPickedMissing) {
    return readFirstSublinkName(sublinks)
  }

  const isPickedInGroup = sublinks.includes(pickedName)

  if (isPickedInGroup) {
    return pickedName
  }

  return readFirstSublinkName(sublinks)
}

function pickRestingLinkLook(isCurrent: boolean, looks: Looks) {
  const isCurrentLink = isCurrent

  if (isCurrentLink) {
    return [looks.link, looks.currentPlate]
  }

  return [looks.link, looks.restingPlate]
}

function pickPressedLinkLook(isCurrent: boolean, looks: Looks) {
  const isCurrentLink = isCurrent

  if (isCurrentLink) {
    return [looks.link, looks.currentPlatePressed]
  }

  return [looks.link, looks.restingPlatePressed]
}

function pickLinkLabelLook(isCurrent: boolean, looks: Looks) {
  const isCurrentLink = isCurrent

  if (isCurrentLink) {
    return [looks.linkLabel, looks.currentPlateLabel]
  }

  return [looks.linkLabel, looks.restingPlateLabel]
}

prepareLooks(describeLooks)
