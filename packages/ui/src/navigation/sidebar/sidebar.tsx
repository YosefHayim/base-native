import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextInputProps,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { MenuIcon } from '../icons/single/menu-glyph'
import { Text, TextInput } from '../words-and-labels/text'
import {
  ColumnEdge,
  DeeperRows,
  MarkedRoom,
  MenuItemRow,
  RowButton,
  SidebarColumn,
  type SidebarProps,
  type SidebarProviderProps,
  SidebarShell,
  SidebarState,
  SmallButton,
  ToggleButton,
  useRowPlace,
} from './sidebar-parts'

export { useSidebar } from './sidebar-parts'

export function SidebarProvider({ style, ...settings }: SidebarProviderProps) {
  const styles = useStyles(createStyles)

  return <SidebarState {...settings} style={[styles.provider, style]} />
}

// The open page has an ink mark at the edge of the column. However deep it lies,
// the mark stands on that one edge, so a glance down it is enough.
export function Sidebar({
  children,
  side = 'left',
  variant = 'sidebar',
  collapsible = 'offcanvas',
  layout = 'simple',
  railMarks = [],
  selectedRailName = null,
  onRailPress,
  style,
  entrance,
}: SidebarProps) {
  const styles = useStyles(createStyles)
  const isSlim = layout == 'slim'

  function showRows(rows: ReactNode) {
    return (
      <MarkedRoom
        style={styles.markedColumn}
        markStyle={styles.travellingRow}
        markStyleRightToLeft={styles.travellingRowRightToLeft}
      >
        {rows}
      </MarkedRoom>
    )
  }

  return (
    <SidebarShell
      entrance={entrance}
      style={[styles.sidebar, isSlim && styles.slimSidebar, isSlim && style]}
    >
      {layout != 'simple' && (
        <MarkedRoom
          style={styles.rail}
          markStyle={styles.travellingRow}
          markStyleRightToLeft={styles.travellingRowRightToLeft}
        >
          {railMarks.map(function showSign({ mark, name }) {
            return (
              <SidebarRow
                key={name}
                isCurrent={name == selectedRailName}
                label={name}
                look={styles.sign}
                style={null}
                onPress={function pressSign() {
                  onRailPress?.(name)
                }}
              >
                <RowWords isCurrent={name == selectedRailName}>{mark}</RowWords>
              </SidebarRow>
            )
          })}
        </MarkedRoom>
      )}

      {isSlim == false && (
        <SidebarColumn
          side={side}
          collapsible={collapsible}
          columnStyle={[
            styles.column,
            variant != 'sidebar' && styles.framedColumn,
          ]}
          style={style}
          atStartStyle={styles.columnAtStart}
          atEndStyle={styles.columnAtEnd}
          foldedStyle={styles.foldedColumn}
          hiddenStyle={styles.hiddenColumn}
          windowStyle={styles.window}
          windowFromTheEndStyle={styles.windowFromTheEnd}
          phoneColumnStyle={styles.phoneColumn}
          scrimStyle={styles.scrim}
          renderRows={showRows}
        >
          {children}
        </SidebarColumn>
      )}
    </SidebarShell>
  )
}

interface SidebarRowProps {
  children: ReactNode
  isCurrent: boolean
  label: string | undefined
  look: StyleProp<ViewStyle>
  onPress: (() => void) | undefined
  style: StyleProp<ViewStyle>
}

// A row of the column or a sign of the rail.
function SidebarRow({ look, ...row }: SidebarRowProps) {
  const styles = useStyles(createStyles)

  return (
    <RowButton
      {...row}
      look={[styles.row, look]}
      currentStyle={styles.currentRow}
      markStyle={styles.rowMark}
      pressedStyle={styles.pressed}
    />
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

  return (
    <ToggleButton
      look={[styles.trigger, children == null && styles.signTrigger]}
      pressedStyle={styles.pressed}
      style={style}
    >
      <MenuIcon width={16} />
      <RowWords isCurrent>{children}</RowWords>
    </ToggleButton>
  )
}

interface SidebarStyleProps {
  style?: StyleProp<ViewStyle>
}

// The edge of the column itself folds it. An app may have no other button for it.
export function SidebarRail({ style }: SidebarStyleProps) {
  const styles = useStyles(createStyles)

  return <ColumnEdge style={[styles.edge, style]} />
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
    <SmallButton
      look={[styles.action, styles.groupAction]}
      pressedStyle={styles.pressed}
      style={style}
      onPress={onPress}
    >
      <RowWords isCurrent>{children}</RowWords>
    </SmallButton>
  )
}

export function SidebarGroupContent({ children, style }: SidebarPartProps) {
  return <View style={style}>{children}</View>
}

export function SidebarMenu({ children, style }: SidebarPartProps) {
  return <View style={style}>{children}</View>
}

export function SidebarMenuItem({ children, style }: SidebarPartProps) {
  const styles = useStyles(createStyles)

  return (
    <MenuItemRow
      style={[styles.item, style]}
      endTypes={[SidebarMenuBadge, SidebarMenuAction]}
      endsStyle={styles.rowEnds}
      endsBesideRowStyle={styles.rowEndsBesideRow}
      endsOverRowStyle={styles.rowEndsOverRow}
    >
      {children}
    </MenuItemRow>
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
  const { depth, coveredEnd, isFolded } = useRowPlace()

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
    <SmallButton
      look={[styles.action, styles.rowEnd]}
      pressedStyle={styles.pressed}
      style={style}
      onPress={onPress}
    >
      <RowWords isCurrent>{children}</RowWords>
    </SmallButton>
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
  return <DeeperRows style={style}>{children}</DeeperRows>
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
