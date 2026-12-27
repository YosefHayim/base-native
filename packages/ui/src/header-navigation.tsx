import { type ComponentRef, useRef, useState } from 'react'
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
import { Button, type ButtonVariant } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { useModalRoom } from './modal-room'
import { readStatusBarHeight } from './status-bar-height'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

interface HeaderNavigationLink {
  name: string
  sublinks: readonly string[]
}

type HeaderNavigationLayout = 'simple' | 'dualTier'

interface HeaderNavigationProps {
  closeMenuLabel: string
  currentCaption: string
  links: readonly HeaderNavigationLink[]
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
  const isSoftCurrent = isCurrent && tone == 'soft'

  function handleLinkPress() {
    onPick(name)
  }

  function pickFaceLook({ pressed }: PressableStateCallbackType) {
    if (isSoftCurrent) {
      return [looks.link, looks.softCurrentPlate]
    }

    const isPressed = pressed

    if (isPressed) {
      return pickPressedLinkLook(isCurrent, looks)
    }

    return pickRestingLinkLook(isCurrent, looks)
  }

  function pickNameLook() {
    if (isSoftCurrent) {
      return [looks.linkLabel, looks.restingPlateLabel]
    }

    return pickLinkLabelLook(isCurrent, looks)
  }

  const labelLook = pickNameLook()

  return (
    <Pressable
      accessibilityRole={role}
      accessibilityState={{ selected: isCurrent }}
      onPress={handleLinkPress}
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
  const theme = useTheme()
  const menuButtonRef = useRef<ComponentRef<typeof View>>(null)
  const viewport = useWindowDimensions()

  function openBelowButton(
    left: number,
    top: number,
    width: number,
    height: number,
  ) {
    const alignedLeft = left + width - menuMinWidth
    const furthestLeft = viewport.width - menuMinWidth - theme.actionGap
    const keptLeft = Math.min(alignedLeft, furthestLeft)

    // measureInWindow gives the physical left edge, as in DropdownMenu.
    onOpenMenu({
      top: top + height + theme.captionGap,
      left: Math.max(keptLeft, theme.actionGap),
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

  return <View style={looks.secondTier}>{sublinks.map(showSublink)}</View>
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
  const firstLinkName = readFirstLinkName(links)

  const [currentName, setCurrentName] = useState(firstLinkName)
  const [pickedSublinkName, setPickedSublinkName] = useState<string | null>(
    null,
  )
  const [menuPlace, setMenuPlace] = useState<HeaderNavigationMenuPlace | null>(
    null,
  )
  const [headerWidth, setHeaderWidth] = useState(0)

  // The width is zero until the header has been measured.
  const isNarrow = headerWidth > 0 && headerWidth < NARROW_HEADER_WIDTH

  const currentLink = readCurrentLink(links, currentName)
  const shownSublinkName = readShownSublinkName(
    currentLink.sublinks,
    pickedSublinkName,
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
    setCurrentName(nextName)
    closeMenu()
  }

  function pickSublink(nextName: string) {
    setPickedSublinkName(nextName)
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
    <View key="links" style={linksLook}>
      {links.map(showLink)}
    </View>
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
              accessibilityLabel={currentCaption}
              accessibilityLiveRegion="polite"
              style={looks.currentCaption}
            >
              {currentName}
            </Text>
          </View>

          {barRows}
        </View>

        <HeaderNavigationSecondTier
          onPick={pickSublink}
          shownSublinkName={shownSublinkName}
          sublinks={currentLink.sublinks}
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

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    entrance: {
      width: '100%',
    },
    header: {
      width: '100%',
      backgroundColor: theme.background,
      borderBottomWidth: lineWidth,
      borderBottomColor: theme.border,
    },
    bar: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: theme.actionGap,
      rowGap: theme.buttonPaddingSmall,
      minHeight: headerBarMinHeight,
      padding: theme.dialogGap,
    },
    brand: {
      flexDirection: 'column',
      flexShrink: 0,
      gap: theme.captionGap,
      // With the bar's own gap this leaves 24 between the name and the links.
      marginEnd: theme.dialogGap,
    },
    brandNarrow: {
      flexGrow: 1,
      marginEnd: 0,
    },
    linksNarrow: {
      width: '100%',
    },
    productName: {
      color: theme.foreground,
      fontSize: theme.bodySize,
      fontWeight: '600',
    },
    currentCaption: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    links: {
      flexDirection: 'row',
      flexGrow: 1,
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.captionGap,
    },
    actions: {
      marginStart: 'auto',
      flexDirection: 'row',
      flexShrink: 0,
      alignItems: 'center',
      gap: theme.actionGap,
    },
    link: {
      alignItems: 'center',
      justifyContent: 'center',
      height: theme.controlHeightSmall,
      paddingHorizontal: theme.buttonPaddingSmall,
      borderRadius: theme.radiusMedium,
    },
    currentPlate: {
      backgroundColor: theme.primary,
    },
    currentPlatePressed: {
      backgroundColor: theme.primaryPressed,
    },
    softCurrentPlate: {
      backgroundColor: theme.secondary,
    },
    restingPlate: {
      backgroundColor: theme.transparent,
    },
    restingPlatePressed: {
      backgroundColor: theme.secondaryPressed,
    },
    linkLabel: {
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    currentPlateLabel: {
      color: theme.primaryForeground,
    },
    restingPlateLabel: {
      color: theme.foreground,
    },
    secondTier: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.captionGap,
      paddingHorizontal: theme.dialogGap,
      paddingVertical: theme.actionGap,
      borderTopWidth: lineWidth,
      borderTopColor: theme.border,
    },
    menuFill: {
      flex: 1,
    },
    scrim: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.scrim,
    },
    scrimPress: {
      flex: 1,
    },
    menuCard: {
      position: 'absolute',
      width: menuMinWidth,
      gap: theme.captionGap,
      padding: theme.actionGap,
      borderRadius: theme.radiusLarge,
      borderWidth: lineWidth,
      borderColor: theme.border,
      backgroundColor: theme.card,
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

function readCurrentLink(
  links: readonly HeaderNavigationLink[],
  currentName: string,
): HeaderNavigationLink {
  function hasCurrentName(link: HeaderNavigationLink) {
    const isCurrent = link.name == currentName

    return isCurrent
  }

  const currentLink = links.find(hasCurrentName)

  const isMissing = currentLink == null

  if (isMissing) {
    throw new Error('Header navigation lost the current link')
  }

  return currentLink
}

function readShownSublinkName(
  sublinks: readonly string[],
  pickedName: string | null,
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
