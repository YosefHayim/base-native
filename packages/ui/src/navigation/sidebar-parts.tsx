// How a sidebar works. How it looks is in sidebar.tsx.
import {
  Children,
  type ComponentType,
  createContext,
  isValidElement,
  type ReactNode,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Modal,
  Pressable,
  type StyleProp,
  useWindowDimensions,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import type { SharedWords } from '../design/language'
import { SharedDirection } from '../design/shared-direction'
import { useWindowBackButton } from '../hooks/use-back-button'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { TravellingMarkRoom, useMarkStop } from '../motion/travelling-mark'
import { pickBarsLook, useModalRoom } from '../overlays/modal-room'
import { WindowTop } from '../overlays/window-top'

interface SidebarWords extends Pick<SharedWords, 'close'> {
  toggleSidebar: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    sidebar: SidebarWords
  }
}

const englishWords = {
  // Only heard, with a screen reader.
  toggleSidebar: 'Toggle sidebar',
}

const PHONE_WIDTH = 768
const SMALL_BUTTON_ROOM = { top: 8, bottom: 8, left: 8, right: 8 }

export type SidebarSide = 'left' | 'right'
export type SidebarVariant = 'sidebar' | 'floating' | 'inset'
export type SidebarCollapsible = 'offcanvas' | 'icon' | 'none'
export type SidebarLayout = 'simple' | 'dualTier' | 'slim'
export type SidebarRailPress = (railName: string) => void

export interface SidebarRailMark {
  mark: string
  name: string
}

export interface SidebarProviderProps {
  children: ReactNode
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (nextOpen: boolean) => void
  style?: StyleProp<ViewStyle>
}

export interface SidebarProps {
  children?: ReactNode
  side?: SidebarSide
  variant?: SidebarVariant
  collapsible?: SidebarCollapsible
  layout?: SidebarLayout
  railMarks?: readonly SidebarRailMark[]
  selectedRailName?: string | null
  onRailPress?: SidebarRailPress
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SidebarShared {
  state: 'expanded' | 'collapsed'
  open: boolean
  setOpen: (nextOpen: boolean) => void
  isMobile: boolean
  openMobile: boolean
  setOpenMobile: (nextOpen: boolean) => void
  toggleSidebar: () => void
}

const SharedSidebar = createContext<SidebarShared | null>(null)

// The column is as narrow as the signs in its rows.
const SharedIsFolded = createContext(false)

// How deep a row lies: 0 for a page, 1 for a page inside it.
const SharedDepth = createContext(0)

// How much of the end of a row lies under its badge and buttons. The words of
// the row stop before it.
const SharedCoveredEnd = createContext(0)

export function useSidebar(): SidebarShared {
  const sidebar = useContext(SharedSidebar)

  if (sidebar == null) {
    throw new Error('Put Sidebar and its parts inside SidebarProvider.')
  }

  return sidebar
}

export function SidebarState({
  children,
  defaultOpen = true,
  open,
  onOpenChange,
  style,
}: SidebarProviderProps) {
  const [openMobile, setOpenMobile] = useState(false)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const window = useWindowDimensions()

  const isMobile = window.width < PHONE_WIDTH
  let state: SidebarShared['state'] = 'collapsed'

  if (isOpen) {
    state = 'expanded'
  }

  function toggleSidebar() {
    if (isMobile) {
      setOpenMobile(openMobile == false)
      return
    }

    changeOpen(isOpen == false)
  }

  return (
    <SharedSidebar
      value={{
        state,
        open: isOpen,
        setOpen: changeOpen,
        isMobile,
        openMobile,
        setOpenMobile,
        toggleSidebar,
      }}
    >
      <View style={style}>{children}</View>
    </SharedSidebar>
  )
}

interface MarkedRoomProps {
  children: ReactNode
  style: StyleProp<ViewStyle>
  // The mark that travels to the open page.
  markStyle: StyleProp<ViewStyle>
  markStyleRightToLeft: StyleProp<ViewStyle>
}

// The mark travels in a lane that never turns around, so its ink needs a side.
export function MarkedRoom({
  children,
  style,
  markStyle,
  markStyleRightToLeft,
}: MarkedRoomProps) {
  const isRightToLeft = useRightToLeft()
  let travellingLook = markStyle

  if (isRightToLeft) {
    travellingLook = markStyleRightToLeft
  }

  return (
    <TravellingMarkRoom markStyle={travellingLook} radius={0} style={style}>
      {children}
    </TravellingMarkRoom>
  )
}

interface SidebarColumnProps {
  children: ReactNode
  side: SidebarSide
  collapsible: SidebarCollapsible
  columnStyle: StyleProp<ViewStyle>
  // From the app, so it comes after the column's own look.
  style: StyleProp<ViewStyle>
  atStartStyle: StyleProp<ViewStyle>
  atEndStyle: StyleProp<ViewStyle>
  foldedStyle: StyleProp<ViewStyle>
  hiddenStyle: StyleProp<ViewStyle>
  windowStyle: StyleProp<ViewStyle>
  windowFromTheEndStyle: StyleProp<ViewStyle>
  phoneColumnStyle: StyleProp<ViewStyle>
  // The dark page behind the column of a phone.
  scrimStyle: StyleProp<ViewStyle>
  // Draws the mark that travels between the rows.
  renderRows: (rows: ReactNode) => ReactNode
}

// Beside the page of a wide screen, over the page of a phone.
export function SidebarColumn(column: SidebarColumnProps) {
  const { isMobile } = useSidebar()

  if (isMobile) {
    return <PhoneColumn {...column} />
  }

  return <PageColumn {...column} />
}

// Beside the page. Away from it, it stays mounted and keeps what was typed.
function PageColumn({
  children,
  collapsible,
  side,
  columnStyle,
  style,
  atStartStyle,
  atEndStyle,
  foldedStyle,
  hiddenStyle,
  renderRows,
}: SidebarColumnProps) {
  const { open } = useSidebar()
  const isFolded = open == false && collapsible == 'icon'
  const isAway = open == false && collapsible == 'offcanvas'

  return (
    <View
      style={[
        columnStyle,
        side == 'left' && atStartStyle,
        side == 'right' && atEndStyle,
        isFolded && foldedStyle,
        style,
        isAway && hiddenStyle,
      ]}
    >
      <SharedIsFolded value={isFolded}>{renderRows(children)}</SharedIsFolded>
    </View>
  )
}

// Over the page of a phone, with the rest of the page dark behind it.
function PhoneColumn({
  children,
  side,
  columnStyle,
  style,
  windowStyle,
  windowFromTheEndStyle,
  phoneColumnStyle,
  scrimStyle,
  renderRows,
}: SidebarColumnProps) {
  const words = useWords('sidebar', englishWords)
  const room = useModalRoom()
  const { openMobile, setOpenMobile } = useSidebar()
  // In a browser the window stands outside the page, which knows its direction.
  const pageDirection = useContext(SharedDirection)

  function closeColumn() {
    setOpenMobile(false)
  }

  const goBack = useWindowBackButton(openMobile, closeColumn)

  return (
    <Modal
      animationType="fade"
      navigationBarTranslucent={room.coversBars}
      statusBarTranslucent={room.coversBars}
      transparent
      visible={openMobile}
      onRequestClose={goBack}
    >
      <WindowTop coversBars={room.coversBars}>
        <View
          dir={pageDirection}
          style={[
            windowStyle,
            side == 'right' && windowFromTheEndStyle,
            { paddingBottom: room.keyboard },
          ]}
        >
          <View
            style={[
              columnStyle,
              phoneColumnStyle,
              style,
              pickBarsLook(side, room),
            ]}
          >
            {renderRows(children)}
          </View>

          <Pressable
            accessibilityLabel={words.close}
            accessibilityRole="button"
            style={scrimStyle}
            onPress={closeColumn}
          />
        </View>
      </WindowTop>
    </Modal>
  )
}

interface SidebarShellProps {
  entrance: EntrancePreset | undefined
  style: StyleProp<ViewStyle>
  children: ReactNode
}

export function SidebarShell({ entrance, style, children }: SidebarShellProps) {
  // Throws outside SidebarProvider, also for a sidebar without a column.
  useSidebar()

  return (
    <Entrance preset={entrance} style={style}>
      {children}
    </Entrance>
  )
}

interface RowButtonProps {
  children: ReactNode
  isCurrent: boolean
  label: string | undefined
  look: StyleProp<ViewStyle>
  currentStyle: StyleProp<ViewStyle>
  // The ink mark at the edge, drawn here while no mark travels.
  markStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  onPress: (() => void) | undefined
  // From the app, so it comes after everything of the kit.
  style: StyleProp<ViewStyle>
}

export function RowButton({
  children,
  isCurrent,
  label,
  look,
  currentStyle,
  markStyle,
  pressedStyle,
  onPress,
  style,
}: RowButtonProps) {
  const { stopRef, hasOwnMark } = useMarkStop(isCurrent)

  return (
    <Pressable
      ref={stopRef}
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-selected={isCurrent}
      aria-current={isCurrent && 'page'}
      style={function pickRowLook({ pressed }) {
        return [
          look,
          hasOwnMark && currentStyle,
          pressed && pressedStyle,
          style,
        ]
      }}
      onPress={onPress}
    >
      {hasOwnMark && <View style={markStyle} />}
      {children}
    </Pressable>
  )
}

interface ToggleButtonProps {
  children: ReactNode
  look: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  style: StyleProp<ViewStyle>
}

export function ToggleButton({
  children,
  look,
  pressedStyle,
  style,
}: ToggleButtonProps) {
  const words = useWords('sidebar', englishWords)
  const { isMobile, open, openMobile, toggleSidebar } = useSidebar()
  let isShown = open

  if (isMobile) {
    isShown = openMobile
  }

  return (
    <Pressable
      accessibilityLabel={words.toggleSidebar}
      accessibilityRole="button"
      aria-expanded={isShown}
      style={function pickTriggerLook({ pressed }) {
        return [look, pressed && pressedStyle, style]
      }}
      onPress={toggleSidebar}
    >
      {children}
    </Pressable>
  )
}

export function ColumnEdge({ style }: { style: StyleProp<ViewStyle> }) {
  const words = useWords('sidebar', englishWords)
  const { toggleSidebar } = useSidebar()

  return (
    <Pressable
      accessibilityLabel={words.toggleSidebar}
      accessibilityRole="button"
      style={style}
      onPress={toggleSidebar}
    />
  )
}

interface SmallButtonProps {
  children: ReactNode
  look: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  style: StyleProp<ViewStyle>
  onPress: (() => void) | undefined
}

export function SmallButton({
  children,
  look,
  pressedStyle,
  style,
  onPress,
}: SmallButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={SMALL_BUTTON_ROOM}
      style={function pickActionLook({ pressed }) {
        return [look, pressed && pressedStyle, style]
      }}
      onPress={onPress}
    >
      {children}
    </Pressable>
  )
}

// What a row knows about the place where it stands.
export function useRowPlace() {
  const depth = useContext(SharedDepth)
  const coveredEnd = useContext(SharedCoveredEnd)
  const isFolded = useContext(SharedIsFolded)

  return { depth, coveredEnd, isFolded }
}

export function DeeperRows({
  children,
  style,
}: {
  children: ReactNode
  style: StyleProp<ViewStyle>
}) {
  const depth = useContext(SharedDepth)

  return (
    <SharedDepth value={depth + 1}>
      <View style={style}>{children}</View>
    </SharedDepth>
  )
}

interface MenuItemRowProps {
  children: ReactNode
  style: StyleProp<ViewStyle>
  // The badge and the button, which stand at the end of the row.
  endTypes: readonly ComponentType<never>[]
  endsStyle: StyleProp<ViewStyle>
  endsBesideRowStyle: StyleProp<ViewStyle>
  endsOverRowStyle: StyleProp<ViewStyle>
}

export function MenuItemRow({
  children,
  style,
  endTypes,
  endsStyle,
  endsBesideRowStyle,
  endsOverRowStyle,
}: MenuItemRowProps) {
  const isFolded = useContext(SharedIsFolded)
  const [rowEndsWidth, setRowEndsWidth] = useState(0)

  function isRowEnd(part: ReactNode): boolean {
    if (isValidElement(part) == false) {
      return false
    }

    return endTypes.some(function isSameType(endType) {
      return part.type == endType
    })
  }

  const parts = Children.toArray(children)
  const rowEnds = parts.filter(isRowEnd)
  const rows = parts.filter(function isRow(part) {
    return isRowEnd(part) == false
  })
  const isOverRow = rowEnds.some(takesItsOwnPlace) == false
  let coveredEnd = 0

  if (rowEnds.length > 0 && isOverRow) {
    coveredEnd = rowEndsWidth
  }

  return (
    <SharedCoveredEnd value={coveredEnd}>
      <View style={style}>
        {rows}

        {/* A folded column has room for the sign of the row alone. */}
        {rowEnds.length > 0 && isFolded == false && (
          <RowEnds
            style={[
              endsStyle,
              isOverRow == false && endsBesideRowStyle,
              isOverRow && endsOverRowStyle,
            ]}
            onMeasure={setRowEndsWidth}
          >
            {rowEnds}
          </RowEnds>
        )}
      </View>
    </SharedCoveredEnd>
  )
}

function takesItsOwnPlace(part: ReactNode): boolean {
  return isValidElement<{ inRow?: boolean }>(part) && part.props.inRow == true
}

interface RowEndsProps {
  children: ReactNode
  style: StyleProp<ViewStyle>
  onMeasure: (width: number) => void
}

// The badge and the buttons of a row stand side by side and never cover another.
function RowEnds({ children, style, onMeasure }: RowEndsProps) {
  const endsRef = useRef<ViewInstance | null>(null)

  // Before the first picture, or a long name would jump back from its badge.
  useLayoutEffect(
    function measureRowEnds() {
      const place = endsRef.current?.getBoundingClientRect()

      if (place != null) {
        onMeasure(place.width)
      }
    },
    [onMeasure],
  )

  return (
    <View
      ref={endsRef}
      pointerEvents="box-none"
      style={style}
      onLayout={function rememberWidth(event) {
        onMeasure(event.nativeEvent.layout.width)
      }}
    >
      {children}
    </View>
  )
}
