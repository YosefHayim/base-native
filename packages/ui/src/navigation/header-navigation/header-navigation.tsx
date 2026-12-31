import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from '../../buttons/button/button'
import { nameWithChoice } from '../../design/spoken-name'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Entrance } from '../../motion/entrance/entrance'
import { TravellingMarkRoom } from '../../motion/travelling-mark/travelling-mark'
import { describePanelLooks } from '../../overlays/panel-looks'
import { PanelRow } from '../../overlays/panel-row'
import { Text } from '../../words-and-labels/text/text'
import {
  type HeaderAction,
  HeaderLinkButton,
  HeaderMenuFrame,
  type HeaderNavigationLink,
  type HeaderNavigationProps,
  listActions,
  useHeaderNavigation,
} from './parts'

// The current link and the smaller links below it are one sheet, so a person
// sees at once which of them belong together.
export function HeaderNavigation(settings: HeaderNavigationProps) {
  const { links, productName, layout = 'simple', style, entrance } = settings
  const {
    words,
    headerRef,
    rememberWidth,
    width,
    linkName,
    sublinkNames,
    shownSublinkName,
    openLink,
    openSublink,
  } = useHeaderNavigation(settings)
  const styles = useStyles(createStyles)

  const hasSecondTier = layout == 'dualTier' && sublinkNames.length > 0
  const hasRoomForLinks = width >= ONE_ROW_WIDTH
  const hasRoomForActions = width >= ACTIONS_WIDTH
  const actions = listActions(settings)

  const linkRow = (
    <TravellingMarkRoom
      inFront
      markStyle={styles.sheet}
      radius={0}
      style={[
        styles.links,
        hasRoomForLinks && styles.linksBesideName,
        hasRoomForLinks == false && styles.linksBelowName,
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
    <Entrance preset={entrance} style={[styles.fullWidth, style]}>
      <View
        ref={headerRef}
        style={[styles.header, hasSecondTier == false && styles.closedHeader]}
        onLayout={rememberWidth}
      >
        <View style={styles.bar}>
          <View style={styles.names}>
            <Text numberOfLines={1} style={styles.productName}>
              {productName}
            </Text>
            <Text
              accessibilityLabel={nameWithChoice(
                words.currentSection,
                linkName,
              )}
              accessibilityLiveRegion="polite"
              numberOfLines={1}
              style={styles.currentName}
            >
              {linkName}
            </Text>
          </View>

          {hasRoomForLinks && linkRow}

          <View style={styles.actions}>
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
              closeMenuLabel={words.closeMenu}
              hasActions={hasRoomForActions == false}
              linkName={linkName}
              links={links}
              menuLabel={words.menu}
              onPickLink={openLink}
            />
          </View>
        </View>

        {hasRoomForLinks == false && linkRow}
      </View>

      {hasSecondTier && (
        <TravellingMarkRoom
          markStyle={styles.underline}
          radius={0}
          style={styles.secondTier}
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
  const styles = useStyles(createStyles)

  return (
    <HeaderLinkButton
      isCurrent={isCurrent}
      name={name}
      onPick={onPick}
      style={styles.link}
      chosenStyle={styles.sheet}
      pressedStyle={styles.pressed}
      edge={<View style={styles.sheetEdge} />}
      markFace={
        <View style={styles.linkOnMark}>
          <View style={styles.sheetEdge} />
          <LinkWords isCurrent>{name}</LinkWords>
        </View>
      }
    >
      <LinkWords isCurrent={isCurrent}>{name}</LinkWords>
    </HeaderLinkButton>
  )
}

function HeaderSublink({ isCurrent, name, onPick }: HeaderLinkProps) {
  const styles = useStyles(createStyles)

  return (
    <HeaderLinkButton
      isCurrent={isCurrent}
      name={name}
      onPick={onPick}
      style={styles.sublink}
      chosenStyle={styles.underline}
      pressedStyle={styles.pressed}
    >
      <LinkWords isCurrent={isCurrent}>{name}</LinkWords>
    </HeaderLinkButton>
  )
}

interface LinkWordsProps {
  children: ReactNode
  isCurrent: boolean
}

function LinkWords({ children, isCurrent }: LinkWordsProps) {
  const styles = useStyles(createStyles)

  return (
    <Text
      numberOfLines={1}
      style={[styles.words, isCurrent && styles.currentWords]}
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
  const styles = useStyles(createStyles)
  const panelLooks = useStyles(describePanelLooks)

  function showRows(closeMenu: () => void) {
    return (
      <>
        {links.map(function showLinkRow({ name }) {
          const isCurrent = name == linkName

          return (
            <PanelRow
              key={name}
              isCurrentPage={isCurrent}
              role="menuitem"
              style={isCurrent && styles.currentRow}
              onPress={function pickThisLink() {
                closeMenu()
                onPickLink(name)
              }}
            >
              {isCurrent && <View style={styles.rowMark} />}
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
      </>
    )
  }

  return (
    <HeaderMenuFrame
      closeMenuLabel={closeMenuLabel}
      menuLabel={menuLabel}
      buttonStyle={styles.menuButton}
      pressedStyle={styles.pressed}
      showRows={showRows}
    >
      <Text numberOfLines={1} style={[styles.words, styles.currentWords]}>
        {menuLabel}
      </Text>
    </HeaderMenuFrame>
  )
}

// Where the name, the links and the buttons stand in one row.
const ONE_ROW_WIDTH = 720
const ACTIONS_WIDTH = 520
const INK_WIDTH = 2
const ROW_MARK_WIDTH = 3

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
