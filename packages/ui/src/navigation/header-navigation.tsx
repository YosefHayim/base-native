import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { Button, type ButtonVariant } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { nameWithChoice } from '../design/spoken-name'
import { useOwnValue } from '../hooks/use-own-value'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { TravellingMarkRoom, useMarkStop } from '../motion/travelling-mark'
import { FloatingPanel } from '../overlays/floating-panel'
import { describePanelLooks, LEAST_MENU_WIDTH } from '../overlays/panel-looks'
import { PanelRow } from '../overlays/panel-row'
import { Text } from '../words-and-labels/text'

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

// The current link and the smaller links below it are one sheet, so a person
// sees at once which of them belong together.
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
  const looks = useLooks(describeLooks)

  const linkName = currentLinkName ?? links[0]?.name ?? ''
  // The app may show a page that isn't in the menu. Then no link is current.
  const currentLink = links.find(function isCurrent(link) {
    return link.name == linkName
  })
  const sublinkNames = currentLink?.sublinks ?? []
  const sublinkName = currentSublinkName ?? sublinkNames[0]
  // A smaller link of another page is remembered, and the first one shows here.
  const shownSublinkName = pickKnownName(sublinkName, sublinkNames)
  const hasSecondTier = layout == 'dualTier' && sublinkNames.length > 0

  // The first picture comes before the header is measured.
  const width = ownWidth ?? window.width
  const hasRoomForLinks = width >= ONE_ROW_WIDTH
  const hasRoomForActions = width >= ACTIONS_WIDTH
  const actions = listActions({
    primaryAction,
    onPrimaryPress,
    secondaryAction,
    onSecondaryPress,
  })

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

  const linkRow = (
    <TravellingMarkRoom
      inFront
      markStyle={looks.sheet}
      radius={0}
      style={[
        looks.links,
        hasRoomForLinks && looks.linksBesideName,
        hasRoomForLinks == false && looks.linksBelowName,
      ]}
    >
      {links.map(function showLink({ name }) {
        return (
          <HeaderLink
            key={name}
            isCurrent={name == linkName}
            name={name}
            onPick={openLink}
          />
        )
      })}
    </TravellingMarkRoom>
  )

  return (
    <Entrance preset={entrance} style={[looks.fullWidth, style]}>
      <View
        ref={headerRef}
        style={[looks.header, hasSecondTier == false && looks.closedHeader]}
        onLayout={rememberWidth}
      >
        <View style={looks.bar}>
          <View style={looks.names}>
            <Text numberOfLines={1} style={looks.productName}>
              {productName}
            </Text>
            <Text
              accessibilityLabel={nameWithChoice(currentCaption, linkName)}
              accessibilityLiveRegion="polite"
              numberOfLines={1}
              style={looks.currentName}
            >
              {linkName}
            </Text>
          </View>

          {hasRoomForLinks && linkRow}

          <View style={looks.actions}>
            {hasRoomForActions &&
              actions.map(function showAction({ label, variant, onPress }) {
                return (
                  <Button
                    key={label}
                    entrance="none"
                    label={label}
                    size="sm"
                    variant={variant}
                    onPress={function runAction() {
                      onPress?.()
                    }}
                  />
                )
              })}

            <HeaderMenu
              actions={actions}
              closeMenuLabel={closeMenuLabel}
              hasActions={hasRoomForActions == false}
              linkName={linkName}
              links={links}
              menuLabel={menuLabel}
              onPickLink={openLink}
            />
          </View>
        </View>

        {hasRoomForLinks == false && linkRow}
      </View>

      {hasSecondTier && (
        <TravellingMarkRoom
          markStyle={looks.underline}
          radius={0}
          style={looks.secondTier}
        >
          {sublinkNames.map(function showSublink(name) {
            return (
              <HeaderSublink
                key={name}
                isCurrent={name == shownSublinkName}
                name={name}
                onPick={openSublink}
              />
            )
          })}
        </TravellingMarkRoom>
      )}
    </Entrance>
  )
}

interface HeaderLinkProps {
  isCurrent: boolean
  name: string
  onPick: (name: string) => void
}

function HeaderLink({ isCurrent, name, onPick }: HeaderLinkProps) {
  const looks = useLooks(describeLooks)
  const { stopRef, hasOwnMark } = useMarkStop(
    isCurrent,
    <View style={looks.linkOnMark}>
      <View style={looks.sheetEdge} />
      <LinkWords isCurrent>{name}</LinkWords>
    </View>,
  )

  return (
    <Pressable
      ref={stopRef}
      accessibilityRole="link"
      accessibilityState={{ selected: isCurrent }}
      aria-current={isCurrent && 'page'}
      style={function pickLinkLook({ pressed }) {
        return [looks.link, hasOwnMark && looks.sheet, pressed && looks.pressed]
      }}
      onPress={function openThisLink() {
        onPick(name)
      }}
    >
      {hasOwnMark && <View style={looks.sheetEdge} />}
      <LinkWords isCurrent={isCurrent}>{name}</LinkWords>
    </Pressable>
  )
}

function HeaderSublink({ isCurrent, name, onPick }: HeaderLinkProps) {
  const looks = useLooks(describeLooks)
  const { stopRef, hasOwnMark } = useMarkStop(isCurrent)

  return (
    <Pressable
      ref={stopRef}
      accessibilityRole="link"
      accessibilityState={{ selected: isCurrent }}
      aria-current={isCurrent && 'page'}
      style={function pickSublinkLook({ pressed }) {
        return [
          looks.sublink,
          hasOwnMark && looks.underline,
          pressed && looks.pressed,
        ]
      }}
      onPress={function openThisSublink() {
        onPick(name)
      }}
    >
      <LinkWords isCurrent={isCurrent}>{name}</LinkWords>
    </Pressable>
  )
}

interface LinkWordsProps {
  children: ReactNode
  isCurrent: boolean
}

function LinkWords({ children, isCurrent }: LinkWordsProps) {
  const looks = useLooks(describeLooks)

  return (
    <Text
      numberOfLines={1}
      style={[looks.words, isCurrent && looks.currentWords]}
    >
      {children}
    </Text>
  )
}

interface HeaderMenuProps {
  actions: readonly HeaderAction[]
  closeMenuLabel: string
  // A narrow header has no room for its buttons, so they stand in the menu.
  hasActions: boolean
  linkName: string
  links: readonly HeaderNavigationLink[]
  menuLabel: string
  onPickLink: (linkName: string) => void
}

function HeaderMenu({
  actions,
  closeMenuLabel,
  hasActions,
  linkName,
  links,
  menuLabel,
  onPickLink,
}: HeaderMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const looks = useLooks(describeLooks)
  const panelLooks = useLooks(describePanelLooks)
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
        accessibilityState={{ expanded: isOpen }}
        aria-expanded={isOpen}
        aria-haspopup={pickPopup()}
        hitSlop={MENU_BUTTON_ROOM}
        style={function pickMenuButtonLook({ pressed }) {
          return [looks.menuButton, pressed && looks.pressed]
        }}
        onPress={function toggleMenu() {
          setIsOpen(isOpen == false)
        }}
      >
        <Text numberOfLines={1} style={[looks.words, looks.currentWords]}>
          {menuLabel}
        </Text>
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
        {links.map(function showLinkRow({ name }) {
          const isCurrent = name == linkName

          return (
            <PanelRow
              key={name}
              isCurrentPage={isCurrent}
              role="menuitem"
              style={isCurrent && looks.currentRow}
              onPress={function pickThisLink() {
                closeMenu()
                onPickLink(name)
              }}
            >
              {isCurrent && <View style={looks.rowMark} />}
              <LinkWords isCurrent={isCurrent}>{name}</LinkWords>
            </PanelRow>
          )
        })}

        {hasActions && <View style={panelLooks.separator} />}

        {hasActions &&
          actions.map(function showActionRow({ label, onPress }) {
            return (
              <PanelRow
                key={label}
                role="menuitem"
                onPress={function runAction() {
                  closeMenu()
                  onPress?.()
                }}
              >
                <LinkWords isCurrent>{label}</LinkWords>
              </PanelRow>
            )
          })}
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

interface HeaderAction {
  label: string
  variant: ButtonVariant
  onPress: (() => void) | undefined
}

interface HeaderActionProps {
  primaryAction: string
  onPrimaryPress: (() => void) | undefined
  secondaryAction: string | undefined
  onSecondaryPress: (() => void) | undefined
}

function listActions({
  primaryAction,
  onPrimaryPress,
  secondaryAction,
  onSecondaryPress,
}: HeaderActionProps): readonly HeaderAction[] {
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

function pickKnownName(
  name: string | undefined,
  knownNames: readonly string[],
): string | undefined {
  if (name != null && knownNames.includes(name)) {
    return name
  }

  return knownNames[0]
}

// Where the name, the links and the buttons stand in one row.
const ONE_ROW_WIDTH = 720
const ACTIONS_WIDTH = 520
const INK_WIDTH = 2
const ROW_MARK_WIDTH = 3
// With this the button is 48 high for a finger.
const MENU_BUTTON_ROOM = 8

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    // In a parent that puts everything in its middle too.
    fullWidth: {
      width: '100%',
    },
    // Solid, because a page may scroll under a header that stays in place.
    header: {
      paddingHorizontal: design.dialogGap,
      backgroundColor: design.background,
    },
    // With a second tier the sheet goes on there, and no line cuts it in two.
    closedHeader: {
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    bar: {
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: design.dialogGap,
      minHeight: 64,
    },
    // The small name stands on one line with the links beside it.
    names: {
      flexShrink: 1,
      justifyContent: 'flex-end',
      paddingVertical: (design.controlHeightLarge - design.labelSize - 6) / 2,
    },
    productName: {
      color: design.foreground,
      fontSize: design.bodySize,
      lineHeight: design.bodySize + 6,
      fontWeight: '600',
    },
    currentName: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
    },
    // At the bottom, where the sheet of the current link goes on.
    links: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-end',
    },
    // Its first word starts where the name above it starts.
    linksBelowName: {
      marginHorizontal: -design.buttonPaddingHorizontal,
    },
    linksBesideName: {
      flex: 1,
      alignContent: 'flex-end',
    },
    link: {
      justifyContent: 'center',
      height: design.controlHeightLarge,
      maxWidth: '100%',
      paddingHorizontal: design.buttonPaddingHorizontal,
    },
    linkOnMark: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: design.buttonPaddingHorizontal,
    },
    sheet: {
      backgroundColor: design.secondary,
    },
    sheetEdge: {
      position: 'absolute',
      start: 0,
      end: 0,
      top: 0,
      height: INK_WIDTH,
      backgroundColor: design.foreground,
    },
    pressed: {
      opacity: 0.6,
    },
    words: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
      fontWeight: '500',
    },
    currentWords: {
      color: design.foreground,
    },
    secondTier: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 20,
      paddingHorizontal: design.dialogGap,
      backgroundColor: design.secondary,
    },
    sublink: {
      justifyContent: 'center',
      height: design.controlHeightLarge,
      maxWidth: '100%',
      borderBottomWidth: INK_WIDTH,
      borderBottomColor: design.transparent,
    },
    underline: {
      borderBottomWidth: INK_WIDTH,
      borderBottomColor: design.foreground,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      marginStart: 'auto',
    },
    menuButton: {
      justifyContent: 'center',
      height: design.controlHeightSmall,
      paddingHorizontal: design.buttonPaddingSmall,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
    },
    currentRow: {
      backgroundColor: design.secondary,
    },
    rowMark: {
      position: 'absolute',
      start: 0,
      top: design.actionGap,
      bottom: design.actionGap,
      width: ROW_MARK_WIDTH,
      backgroundColor: design.foreground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
