import {
  Children,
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
  StyleSheet,
  type TextInputProps,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { SharedDirection } from '../design/shared-direction'
import { useWindowBackButton } from '../hooks/use-back-button'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { MenuIcon } from '../icons/single/menu-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { TravellingMarkRoom, useMarkStop } from '../motion/travelling-mark'
import { pickBarsLook, useModalRoom } from '../overlays/modal-room'
import { WindowTop } from '../overlays/window-top'
import { Text, TextInput } from '../words-and-labels/text'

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

export function useSidebar(): SidebarShared {
  const sidebar = useContext(SharedSidebar)

  if (sidebar == null) {
    throw new Error('Put Sidebar and its parts inside SidebarProvider.')
  }

  return sidebar
}

interface SidebarProviderProps {
  children: ReactNode
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (nextOpen: boolean) => void
  style?: StyleProp<ViewStyle>
}

export function SidebarProvider({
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
  const styles = useStyles(createStyles)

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
      <View style={[styles.provider, style]}>{children}</View>
    </SharedSidebar>
  )
}

type SidebarSide = 'left' | 'right'
type SidebarVariant = 'sidebar' | 'floating' | 'inset'
type SidebarCollapsible = 'offcanvas' | 'icon' | 'none'
type SidebarLayout = 'simple' | 'dualTier' | 'slim'
type SidebarRailPress = (railName: string) => void

interface SidebarRailMark {
  mark: string
  name: string
}

interface SidebarProps {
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

const noRailMarks: readonly SidebarRailMark[] = []

// The open page has an ink mark at the edge of the column. However deep it lies,
// the mark stands on that one edge, so a glance down it is enough.
export function Sidebar({
  children,
  side = 'left',
  variant = 'sidebar',
  collapsible = 'offcanvas',
  layout = 'simple',
  railMarks = noRailMarks,
  selectedRailName = null,
  onRailPress,
  style,
  entrance,
}: SidebarProps) {
  const styles = useStyles(createStyles)
  const { isMobile } = useSidebar()
  const isSlim = layout == 'slim'

  return (
    <Entrance
      preset={entrance}
      style={[styles.sidebar, isSlim && styles.slimSidebar, isSlim && style]}
    >
      {layout != 'simple' && (
        <SignRail
          marks={railMarks}
          selectedName={selectedRailName}
          onRailPress={onRailPress}
        />
      )}

      {isSlim == false && isMobile && (
        <PhoneColumn side={side} style={style} variant={variant}>
          {children}
        </PhoneColumn>
      )}

      {isSlim == false && isMobile == false && (
        <PageColumn
          collapsible={collapsible}
          side={side}
          style={style}
          variant={variant}
        >
          {children}
        </PageColumn>
      )}
    </Entrance>
  )
}

interface PhoneColumnProps {
  children: ReactNode
  side: SidebarSide
  variant: SidebarVariant
  style: StyleProp<ViewStyle>
}

interface PageColumnProps extends PhoneColumnProps {
  collapsible: SidebarCollapsible
}

// The column is as narrow as the signs in its rows.
const SharedIsFolded = createContext(false)

// Beside the page. Away from it, it stays mounted and keeps what was typed.
function PageColumn({
  children,
  collapsible,
  side,
  variant,
  style,
}: PageColumnProps) {
  const styles = useStyles(createStyles)
  const { open } = useSidebar()
  const isFolded = open == false && collapsible == 'icon'
  const isAway = open == false && collapsible == 'offcanvas'

  return (
    <View
      style={[
        styles.column,
        side == 'left' && styles.columnAtStart,
        side == 'right' && styles.columnAtEnd,
        variant != 'sidebar' && styles.framedColumn,
        isFolded && styles.foldedColumn,
        isAway && styles.hiddenColumn,
        style,
        isAway && styles.hiddenColumn,
      ]}
    >
      <SharedIsFolded value={isFolded}>
        <MarkedColumn>{children}</MarkedColumn>
      </SharedIsFolded>
    </View>
  )
}

// Over the page of a phone, with the rest of the page dark behind it.
function PhoneColumn({ children, side, variant, style }: PhoneColumnProps) {
  const styles = useStyles(createStyles)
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
            styles.window,
            side == 'right' && styles.windowFromTheEnd,
            { paddingBottom: room.keyboard },
          ]}
        >
          <View
            style={[
              styles.column,
              styles.phoneColumn,
              variant != 'sidebar' && styles.framedColumn,
              style,
              pickBarsLook(side, room),
            ]}
          >
            <MarkedColumn>{children}</MarkedColumn>
          </View>

          <Pressable
            accessibilityLabel={words.close}
            accessibilityRole="button"
            style={styles.scrim}
            onPress={closeColumn}
          />
        </View>
      </WindowTop>
    </Modal>
  )
}

function MarkedColumn({ children }: { children: ReactNode }) {
  const styles = useStyles(createStyles)

  return (
    <TravellingMarkRoom
      markStyle={useTravellingRowLook()}
      radius={0}
      style={styles.markedColumn}
    >
      {children}
    </TravellingMarkRoom>
  )
}

// The mark travels in a lane that never turns around, so its ink needs a side.
function useTravellingRowLook() {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()

  if (isRightToLeft) {
    return styles.travellingRowRightToLeft
  }

  return styles.travellingRow
}

interface SignRailProps {
  marks: readonly SidebarRailMark[]
  selectedName: string | null
  onRailPress: SidebarRailPress | undefined
}

function SignRail({ marks, selectedName, onRailPress }: SignRailProps) {
  const styles = useStyles(createStyles)

  return (
    <TravellingMarkRoom
      markStyle={useTravellingRowLook()}
      radius={0}
      style={styles.rail}
    >
      {marks.map(function showSign({ mark, name }) {
        return (
          <SidebarRow
            key={name}
            isCurrent={name == selectedName}
            label={name}
            look={styles.sign}
            style={null}
            onPress={function pressSign() {
              onRailPress?.(name)
            }}
          >
            <RowWords isCurrent={name == selectedName}>{mark}</RowWords>
          </SidebarRow>
        )
      })}
    </TravellingMarkRoom>
  )
}

interface SidebarRowProps {
  children: ReactNode
  isCurrent: boolean
  label: string | undefined
  look: StyleProp<ViewStyle>
  onPress: (() => void) | undefined
  // From the app, so it comes after everything of the kit.
  style: StyleProp<ViewStyle>
}

function SidebarRow({
  children,
  isCurrent,
  label,
  look,
  onPress,
  style,
}: SidebarRowProps) {
  const styles = useStyles(createStyles)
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
          styles.row,
          look,
          hasOwnMark && styles.currentRow,
          pressed && styles.pressed,
          style,
        ]
      }}
      onPress={onPress}
    >
      {hasOwnMark && <View style={styles.rowMark} />}
      {children}
    </Pressable>
  )
}

interface RowWordsProps {
  children: ReactNode
  isCurrent: boolean
  look?: StyleProp<TextStyle>
}

function RowWords({ children, isCurrent, look }: RowWordsProps) {
  const styles = useStyles(createStyles)

  if (typeof children != 'string' && typeof children != 'number') {
    return children
  }

  return (
    <Text
      numberOfLines={1}
      style={[styles.words, look, isCurrent && styles.currentWords]}
    >
      {children}
    </Text>
  )
}

interface SidebarTriggerProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SidebarTrigger({ children, style }: SidebarTriggerProps) {
  const styles = useStyles(createStyles)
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
        return [
          styles.trigger,
          children == null && styles.signTrigger,
          pressed && styles.pressed,
          style,
        ]
      }}
      onPress={toggleSidebar}
    >
      <MenuIcon width={16} />
      <RowWords isCurrent>{children}</RowWords>
    </Pressable>
  )
}

interface SidebarStyleProps {
  style?: StyleProp<ViewStyle>
}

// The edge of the column itself folds it. An app may have no other button for it.
export function SidebarRail({ style }: SidebarStyleProps) {
  const styles = useStyles(createStyles)
  const words = useWords('sidebar', englishWords)
  const { toggleSidebar } = useSidebar()

  return (
    <Pressable
      accessibilityLabel={words.toggleSidebar}
      accessibilityRole="button"
      style={[styles.edge, style]}
      onPress={toggleSidebar}
    />
  )
}

interface SidebarPartProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SidebarInset({ children, style }: SidebarPartProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.inset, style]}>{children}</View>
}

interface SidebarInputProps
  extends Pick<
    TextInputProps,
    | 'value'
    | 'defaultValue'
    | 'onChangeText'
    | 'placeholder'
    | 'accessibilityLabel'
  > {
  style?: StyleProp<TextStyle>
}

export function SidebarInput({ style, ...writing }: SidebarInputProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <TextInput
      {...writing}
      focusedLook={styles.focusedInput}
      placeholderTextColor={design.mutedForeground}
      style={[styles.input, style]}
    />
  )
}

export function SidebarHeader({ children, style }: SidebarPartProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.header, style]}>{children}</View>
}

export function SidebarFooter({ children, style }: SidebarPartProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.header, style]}>{children}</View>
}

export function SidebarSeparator({ style }: SidebarStyleProps) {
  const styles = useStyles(createStyles)

  return <View accessibilityRole="none" style={[styles.separator, style]} />
}

export function SidebarContent({ children, style }: SidebarPartProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.content, style]}>{children}</View>
}

export function SidebarGroup({ children, style }: SidebarPartProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.group, style]}>{children}</View>
}

interface SidebarGroupLabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function SidebarGroupLabel({ children, style }: SidebarGroupLabelProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.groupLabel, style]}>{children}</Text>
}

interface SidebarActionProps {
  children: ReactNode
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

export function SidebarGroupAction({
  children,
  onPress,
  style,
}: SidebarActionProps) {
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={SMALL_BUTTON_ROOM}
      style={function pickActionLook({ pressed }) {
        return [
          styles.action,
          styles.groupAction,
          pressed && styles.pressed,
          style,
        ]
      }}
      onPress={onPress}
    >
      <RowWords isCurrent>{children}</RowWords>
    </Pressable>
  )
}

export function SidebarGroupContent({ children, style }: SidebarPartProps) {
  return <View style={style}>{children}</View>
}

export function SidebarMenu({ children, style }: SidebarPartProps) {
  return <View style={style}>{children}</View>
}

// How deep a row lies: 0 for a page, 1 for a page inside it.
const SharedDepth = createContext(0)

// How much of the end of a row lies under its badge and buttons. The words of
// the row stop before it.
const SharedCoveredEnd = createContext(0)

export function SidebarMenuItem({ children, style }: SidebarPartProps) {
  const styles = useStyles(createStyles)
  const isFolded = useContext(SharedIsFolded)
  const [rowEndsWidth, setRowEndsWidth] = useState(0)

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
      <View style={[styles.item, style]}>
        {rows}

        {/* A folded column has room for the sign of the row alone. */}
        {rowEnds.length > 0 && isFolded == false && (
          <RowEnds isOverRow={isOverRow} onMeasure={setRowEndsWidth}>
            {rowEnds}
          </RowEnds>
        )}
      </View>
    </SharedCoveredEnd>
  )
}

function isRowEnd(part: ReactNode): boolean {
  if (isValidElement(part) == false) {
    return false
  }

  return part.type == SidebarMenuBadge || part.type == SidebarMenuAction
}

function takesItsOwnPlace(part: ReactNode): boolean {
  return (
    isValidElement<SidebarMenuActionProps>(part) && part.props.inRow == true
  )
}

interface RowEndsProps {
  children: ReactNode
  isOverRow: boolean
  onMeasure: (width: number) => void
}

// The badge and the buttons of a row stand side by side and never cover another.
function RowEnds({ children, isOverRow, onMeasure }: RowEndsProps) {
  const styles = useStyles(createStyles)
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
      style={[
        styles.rowEnds,
        isOverRow == false && styles.rowEndsBesideRow,
        isOverRow && styles.rowEndsOverRow,
      ]}
      onLayout={function rememberWidth(event) {
        onMeasure(event.nativeEvent.layout.width)
      }}
    >
      {children}
    </View>
  )
}

interface SidebarMenuButtonProps {
  children: ReactNode
  variant?: 'default' | 'outline'
  size?: 'md' | 'sm' | 'lg'
  active?: boolean
  tooltip?: string
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

export function SidebarMenuButton({
  children,
  variant = 'default',
  size = 'md',
  active = false,
  tooltip,
  onPress,
  style,
}: SidebarMenuButtonProps) {
  const styles = useStyles(createStyles)
  const depth = useContext(SharedDepth)
  const coveredEnd = useContext(SharedCoveredEnd)
  const isFolded = useContext(SharedIsFolded)

  return (
    <SidebarRow
      isCurrent={active}
      label={tooltip}
      look={[
        styles.menuRow,
        size == 'sm' && styles.smallRow,
        size == 'lg' && styles.largeRow,
        depth > 0 && { paddingStart: ROW_START + depth * DEPTH_STEP },
        coveredEnd > 0 && { paddingEnd: coveredEnd + ROW_END_GAP },
        isFolded && styles.foldedRow,
        variant == 'outline' && styles.outlineRow,
      ]}
      style={style}
      onPress={onPress}
    >
      <RowWords isCurrent={active} look={size == 'sm' && styles.smallWords}>
        {children}
      </RowWords>
    </SidebarRow>
  )
}

interface SidebarMenuActionProps extends SidebarActionProps {
  // In a place of its own instead of over the end of the row. The item around it
  // reads this.
  inRow?: boolean
}

export function SidebarMenuAction({
  children,
  onPress,
  style,
}: SidebarMenuActionProps) {
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={SMALL_BUTTON_ROOM}
      style={function pickActionLook({ pressed }) {
        return [styles.action, styles.rowEnd, pressed && styles.pressed, style]
      }}
      onPress={onPress}
    >
      <RowWords isCurrent>{children}</RowWords>
    </Pressable>
  )
}

export function SidebarMenuBadge({ children, style }: SidebarPartProps) {
  const styles = useStyles(createStyles)

  return (
    <View pointerEvents="none" style={[styles.badge, styles.rowEnd, style]}>
      <RowWords isCurrent={false} look={styles.badgeWords}>
        {children}
      </RowWords>
    </View>
  )
}

interface SidebarMenuSkeletonProps {
  showIcon?: boolean
  style?: StyleProp<ViewStyle>
}

export function SidebarMenuSkeleton({
  showIcon = false,
  style,
}: SidebarMenuSkeletonProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.row, styles.menuRow, style]}>
      {showIcon && <View style={styles.missingSign} />}
      <View style={styles.missingWords} />
    </View>
  )
}

export function SidebarMenuSub({ children, style }: SidebarPartProps) {
  const depth = useContext(SharedDepth)

  return (
    <SharedDepth value={depth + 1}>
      <View style={style}>{children}</View>
    </SharedDepth>
  )
}

export function SidebarMenuSubItem({ children, style }: SidebarPartProps) {
  return <SidebarMenuItem style={style}>{children}</SidebarMenuItem>
}

interface SidebarMenuSubButtonProps {
  children: ReactNode
  size?: 'md' | 'sm'
  active?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

export function SidebarMenuSubButton(button: SidebarMenuSubButtonProps) {
  return <SidebarMenuButton {...button} />
}

const PHONE_WIDTH = 768
const COLUMN_WIDTH = 256
const FOLDED_WIDTH = 48
const RAIL_WIDTH = 64
const EDGE_WIDTH = 16
const MARK_WIDTH = 3
const ROW_START = 16
const DEPTH_STEP = 16
// Twice this is the room between the last part and the edge of the column.
const ROW_END_GAP = 8
const SMALL_BUTTON = 24
const SMALL_BUTTON_ROOM = { top: 8, bottom: 8, left: 8, right: 8 }

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    provider: {
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    sidebar: {
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    slimSidebar: {
      alignSelf: 'stretch',
    },
    column: {
      width: COLUMN_WIDTH,
      backgroundColor: design.sidebar,
      borderColor: design.border,
    },
    columnAtStart: {
      borderEndWidth: 1,
    },
    columnAtEnd: {
      borderStartWidth: 1,
    },
    // Its corners cut off the rows, which reach from edge to edge.
    framedColumn: {
      borderWidth: 1,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      overflow: 'hidden',
    },
    foldedColumn: {
      width: FOLDED_WIDTH,
    },
    hiddenColumn: {
      display: 'none',
    },
    window: {
      flex: 1,
      flexDirection: 'row',
    },
    windowFromTheEnd: {
      flexDirection: 'row-reverse',
    },
    phoneColumn: {
      maxWidth: '85%',
      zIndex: 1,
      boxShadow: design.sheetShadow,
    },
    scrim: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.scrim,
    },
    markedColumn: {
      flex: 1,
    },
    rail: {
      width: RAIL_WIDTH,
      paddingVertical: design.actionGap,
      borderEndWidth: 1,
      borderEndColor: design.border,
      backgroundColor: design.sidebar,
    },
    sign: {
      justifyContent: 'center',
      height: design.controlHeightLarge,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      // The column cuts off what stands out, so the ring of the keys is inside.
      outlineOffset: -2,
    },
    menuRow: {
      flex: 1,
      minHeight: design.controlHeight,
      paddingStart: ROW_START,
      paddingEnd: design.dialogGap,
    },
    smallRow: {
      minHeight: design.controlHeightSmall,
    },
    largeRow: {
      minHeight: design.controlHeight + design.actionGap,
    },
    foldedRow: {
      justifyContent: 'center',
      paddingStart: MARK_WIDTH,
      paddingEnd: MARK_WIDTH,
    },
    outlineRow: {
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    currentRow: {
      backgroundColor: design.secondary,
    },
    rowMark: {
      position: 'absolute',
      start: 0,
      top: 0,
      bottom: 0,
      width: MARK_WIDTH,
      backgroundColor: design.foreground,
    },
    travellingRow: {
      backgroundColor: design.secondary,
      borderLeftWidth: MARK_WIDTH,
      borderLeftColor: design.foreground,
    },
    travellingRowRightToLeft: {
      backgroundColor: design.secondary,
      borderRightWidth: MARK_WIDTH,
      borderRightColor: design.foreground,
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
    smallWords: {
      fontSize: design.labelSize - 1,
    },
    trigger: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: design.actionGap,
      minHeight: design.controlHeight,
    },
    signTrigger: {
      justifyContent: 'center',
      width: design.controlHeight,
      borderRadius: design.radiusMedium,
    },
    edge: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      end: -EDGE_WIDTH / 2,
      zIndex: 1,
      width: EDGE_WIDTH,
    },
    inset: {
      flex: 1,
      minWidth: 0,
      backgroundColor: design.background,
    },
    input: {
      height: design.controlHeight,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    focusedInput: {
      borderColor: design.focusRing,
      boxShadow: `0 0 0 1px ${design.focusRing}`,
    },
    header: {
      gap: design.actionGap,
      paddingHorizontal: design.dialogGap,
      paddingVertical: design.fieldPaddingHorizontal,
    },
    separator: {
      height: 1,
      backgroundColor: design.border,
    },
    content: {
      flex: 1,
      minHeight: 0,
      gap: design.actionGap,
      paddingVertical: design.actionGap,
    },
    group: {
      flexShrink: 1,
    },
    groupLabel: {
      paddingHorizontal: design.dialogGap,
      paddingVertical: design.captionGap,
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      lineHeight: design.labelSize + 5,
    },
    action: {
      alignItems: 'center',
      justifyContent: 'center',
      width: SMALL_BUTTON,
      height: SMALL_BUTTON,
      borderRadius: design.radiusMedium,
    },
    groupAction: {
      position: 'absolute',
      top: 2,
      end: design.dialogGap,
    },
    item: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    rowEnds: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingEnd: ROW_END_GAP,
    },
    rowEndsBesideRow: {
      paddingStart: ROW_END_GAP,
    },
    rowEndsOverRow: {
      position: 'absolute',
      end: 0,
    },
    rowEnd: {
      marginEnd: ROW_END_GAP,
    },
    badge: {
      alignItems: 'flex-end',
      justifyContent: 'center',
      minWidth: SMALL_BUTTON,
      height: SMALL_BUTTON,
    },
    badgeWords: {
      fontVariant: ['tabular-nums'],
    },
    missingSign: {
      width: 20,
      height: 20,
      borderRadius: 6,
      backgroundColor: design.border,
    },
    missingWords: {
      width: '70%',
      height: 12,
      borderRadius: 6,
      backgroundColor: design.border,
    },
  })

  return styles
}

prepareStyles(createStyles)
