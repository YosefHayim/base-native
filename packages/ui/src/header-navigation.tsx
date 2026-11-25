import { useState } from 'react'
import {
  Modal,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  Text,
  View,
} from 'react-native'

import { Button, type ButtonVariant } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

interface HeaderNavigationLink {
  name: string
  sublinks: readonly string[]
}

type HeaderNavigationTier = 'simple' | 'dualTier'

interface HeaderNavigationProps {
  closeMenuLabel: string
  currentCaption: string
  links: readonly HeaderNavigationLink[]
  menuLabel: string
  primaryAction: string
  productName: string
  secondaryAction: string
  tier: HeaderNavigationTier
  entrance?: EntrancePreset
}

interface HeaderNavigationAction {
  label: string
  variant: ButtonVariant
}

interface HeaderNavigationActionsProps {
  menuLabel: string
  onOpenMenu: () => void
  primaryAction: string
  secondaryAction: string
}

interface HeaderNavigationLinkPlateProps {
  isCurrent: boolean
  name: string
  onPick: (nextName: string) => void
  role: 'link' | 'menuitem'
}

interface HeaderNavigationSecondTierProps {
  onPick: (nextName: string) => void
  shownSublinkName: string | null
  sublinks: readonly string[]
  tier: HeaderNavigationTier
}

interface HeaderNavigationMenuProps {
  closeMenuLabel: string
  currentName: string
  isOpen: boolean
  links: readonly HeaderNavigationLink[]
  onDismiss: () => void
  onPick: (nextName: string) => void
}

function HeaderNavigationLinkPlate({
  isCurrent,
  name,
  onPick,
  role,
}: HeaderNavigationLinkPlateProps) {
  function handleLinkPress() {
    onPick(name)
  }

  function pickFaceLook({ pressed }: PressableStateCallbackType) {
    const isPressed = pressed

    if (isPressed) {
      return pickPressedLinkLook(isCurrent)
    }

    return pickRestingLinkLook(isCurrent)
  }

  const labelLook = pickLinkLabelLook(isCurrent)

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
  menuLabel,
  onOpenMenu,
  primaryAction,
  secondaryAction,
}: HeaderNavigationActionsProps) {
  const headerActions: readonly HeaderNavigationAction[] = [
    { label: secondaryAction, variant: 'outline' },
    { label: primaryAction, variant: 'primary' },
  ]

  function showAction(action: HeaderNavigationAction) {
    return (
      <Button
        key={action.label}
        label={action.label}
        size="small"
        variant={action.variant}
      />
    )
  }

  return (
    <View style={looks.actions}>
      {headerActions.map(showAction)}

      <Button
        label={menuLabel}
        onPress={onOpenMenu}
        size="small"
        variant="outline"
      />
    </View>
  )
}

function HeaderNavigationSecondTier({
  onPick,
  shownSublinkName,
  sublinks,
  tier,
}: HeaderNavigationSecondTierProps) {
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
      />
    )
  }

  return <View style={looks.secondTier}>{sublinks.map(showSublink)}</View>
}

function HeaderNavigationMenu({
  closeMenuLabel,
  currentName,
  isOpen,
  links,
  onDismiss,
  onPick,
}: HeaderNavigationMenuProps) {
  const isClosed = isOpen == false

  if (isClosed) {
    return null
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

  return (
    <Modal animationType="fade" onRequestClose={onDismiss} transparent visible>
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
          style={looks.menuCard}
        >
          {links.map(showMenuLink)}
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
  tier,
  entrance = 'rise',
}: HeaderNavigationProps) {
  const firstLinkName = readFirstLinkName(links)

  const [currentName, setCurrentName] = useState(firstLinkName)
  const [pickedSublinkName, setPickedSublinkName] = useState<string | null>(
    null,
  )
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const currentLink = readCurrentLink(links, currentName)
  const shownSublinkName = readShownSublinkName(
    currentLink.sublinks,
    pickedSublinkName,
  )

  function closeMenu() {
    setIsMenuOpen(false)
  }

  function openMenu() {
    setIsMenuOpen(true)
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

  return (
    <Entrance preset={entrance} style={looks.header}>
      <View style={looks.header}>
        <View style={looks.bar}>
          <View style={looks.brand}>
            <Text style={looks.productName}>{productName}</Text>

            <Text
              accessibilityLabel={currentCaption}
              accessibilityLiveRegion="polite"
              style={looks.currentCaption}
            >
              {currentName}
            </Text>
          </View>

          <View style={looks.links}>{links.map(showLink)}</View>

          <HeaderNavigationActions
            menuLabel={menuLabel}
            onOpenMenu={openMenu}
            primaryAction={primaryAction}
            secondaryAction={secondaryAction}
          />
        </View>

        <HeaderNavigationSecondTier
          onPick={pickSublink}
          shownSublinkName={shownSublinkName}
          sublinks={currentLink.sublinks}
          tier={tier}
        />

        <HeaderNavigationMenu
          closeMenuLabel={closeMenuLabel}
          currentName={currentName}
          isOpen={isMenuOpen}
          links={links}
          onDismiss={closeMenu}
          onPick={pickLink}
        />
      </View>
    </Entrance>
  )
}

const lineWidth = 1
const headerBarMinHeight = 64
const menuMinWidth = 220

const looks = StyleSheet.create({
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
    gap: theme.actionGap,
    minHeight: headerBarMinHeight,
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: theme.actionGap,
  },
  brand: {
    flexDirection: 'column',
    flexShrink: 0,
    gap: theme.captionGap,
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
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: theme.actionGap,
    borderTopWidth: lineWidth,
    borderTopColor: theme.border,
  },
  menuFill: {
    flex: 1,
    justifyContent: 'flex-start',
    padding: theme.dialogPadding,
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: theme.scrim,
  },
  scrimPress: {
    flex: 1,
  },
  menuCard: {
    alignSelf: 'flex-start',
    minWidth: menuMinWidth,
    gap: theme.captionGap,
    padding: theme.actionGap,
    borderRadius: theme.radiusLarge,
    borderWidth: lineWidth,
    borderColor: theme.border,
    backgroundColor: theme.card,
  },
})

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

function pickRestingLinkLook(isCurrent: boolean) {
  const isCurrentLink = isCurrent

  if (isCurrentLink) {
    return [looks.link, looks.currentPlate]
  }

  return [looks.link, looks.restingPlate]
}

function pickPressedLinkLook(isCurrent: boolean) {
  const isCurrentLink = isCurrent

  if (isCurrentLink) {
    return [looks.link, looks.currentPlatePressed]
  }

  return [looks.link, looks.restingPlatePressed]
}

function pickLinkLabelLook(isCurrent: boolean) {
  const isCurrentLink = isCurrent

  if (isCurrentLink) {
    return [looks.linkLabel, looks.currentPlateLabel]
  }

  return [looks.linkLabel, looks.restingPlateLabel]
}
