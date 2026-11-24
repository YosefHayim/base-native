import {
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
  useState,
} from 'react'
import {
  Dimensions,
  Modal,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  TextInput,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

const BORDER_WIDTH = 1
const SIDEBAR_EXPANDED_WIDTH = 256
const SIDEBAR_LAYER = 1
const TOGGLE_SIDEBAR_LABEL = 'Toggle sidebar'

type SidebarOpenness = 'expanded' | 'collapsed'

type SidebarSide = 'left' | 'right'

type SidebarVariant = 'sidebar' | 'floating' | 'inset'

type SidebarCollapsible = 'offcanvas' | 'icon' | 'none'

type SidebarLayout =
  | 'simple'
  | 'dualTier'
  | 'slim'
  | 'sectionDividers'
  | 'sectionSubheadings'

type SidebarShell = 'column' | 'railBesideColumn' | 'railOnly'

interface SidebarRailMark {
  mark: string
  name: string
}

type SidebarRailPress = (railName: string) => void

type SidebarMenuButtonVariant = 'default' | 'outline'

type SidebarMenuButtonSize = 'default' | 'sm' | 'lg'

type SidebarMenuSubButtonSize = 'md' | 'sm'

interface SidebarShared {
  state: SidebarOpenness
  open: boolean
  setOpen: (nextOpen: boolean) => void
  isMobile: boolean
  openMobile: boolean
  setOpenMobile: (nextOpen: boolean) => void
  toggleSidebar: () => void
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedSidebar = createContext<SidebarShared | null>(null)

const collapsedOffcanvasWidth = 0
const sidebarIconWidth = 48
const iconRailWidth = 64
const sidebarRailWidth = 16
const skeletonBarWidth = '70%'
const noRailMarks: readonly SidebarRailMark[] = []

const looks = StyleSheet.create({
  provider: {
    flexDirection: 'row',
    position: 'relative',
    alignItems: 'stretch',
    width: '100%',
  },
  column: {
    flexDirection: 'column',
    overflow: 'hidden',
    backgroundColor: theme.sidebar,
  },
  widthExpanded: {
    width: SIDEBAR_EXPANDED_WIDTH,
  },
  widthOffcanvas: {
    width: collapsedOffcanvasWidth,
  },
  widthIcon: {
    width: sidebarIconWidth,
  },
  variantSidebar: {
    backgroundColor: theme.sidebar,
  },
  variantFramed: {
    borderRadius: theme.radiusMedium,
    borderWidth: BORDER_WIDTH,
    borderColor: theme.border,
  },
  sideLeft: {
    position: 'relative',
  },
  sideRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    end: 0,
    zIndex: SIDEBAR_LAYER,
  },
  phoneFrame: {
    ...StyleSheet.absoluteFill,
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: theme.scrim,
  },
  phoneColumn: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: SIDEBAR_EXPANDED_WIDTH,
    flexDirection: 'column',
    overflow: 'hidden',
    zIndex: SIDEBAR_LAYER,
    backgroundColor: theme.sidebar,
  },
  phoneSideLeft: {
    start: 0,
  },
  phoneSideRight: {
    end: 0,
  },
  trigger: {
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: theme.controlHeight,
    minHeight: theme.controlHeight,
  },
  triggerMark: {
    color: theme.foreground,
    fontSize: theme.titleSize,
  },
  rail: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    end: 0,
    width: sidebarRailWidth,
    zIndex: SIDEBAR_LAYER,
    borderEndWidth: BORDER_WIDTH,
    borderEndColor: theme.border,
  },
  inset: {
    flex: 1,
    flexDirection: 'column',
    backgroundColor: theme.background,
  },
  input: {
    height: theme.controlHeightSmall,
    paddingHorizontal: theme.fieldPaddingHorizontal,
    borderRadius: theme.radiusMedium,
    borderWidth: BORDER_WIDTH,
    borderColor: theme.input,
    backgroundColor: theme.background,
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  section: {
    flexDirection: 'column',
    gap: theme.actionGap,
    padding: theme.actionGap,
  },
  content: {
    flex: 1,
    flexDirection: 'column',
    gap: theme.actionGap,
    padding: theme.actionGap,
  },
  group: {
    flexDirection: 'column',
    gap: theme.captionGap,
    padding: theme.actionGap,
  },
  groupLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  groupAction: {
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: theme.controlHeightSmall,
    minHeight: theme.controlHeightSmall,
  },
  groupContent: {
    flexDirection: 'column',
  },
  menu: {
    flexDirection: 'column',
    gap: theme.captionGap,
    width: '100%',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  menuSub: {
    flexDirection: 'column',
    gap: theme.captionGap,
    marginStart: theme.actionGap,
    paddingStart: theme.actionGap,
    borderStartWidth: BORDER_WIDTH,
    borderStartColor: theme.border,
  },
  separator: {
    height: BORDER_WIDTH,
    width: '100%',
    backgroundColor: theme.border,
  },
  menuButton: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: theme.radiusMedium,
    paddingHorizontal: theme.fieldPaddingHorizontal,
    gap: theme.actionGap,
  },
  menuButtonDefault: {
    backgroundColor: theme.transparent,
  },
  menuButtonOutline: {
    backgroundColor: theme.background,
    borderWidth: BORDER_WIDTH,
    borderColor: theme.border,
  },
  menuButtonSizeDefault: {
    minHeight: theme.controlHeightSmall,
  },
  menuButtonSizeSmall: {
    minHeight: theme.controlHeightExtraSmall,
  },
  menuButtonSizeLarge: {
    minHeight: theme.controlHeightLarge,
  },
  menuButtonActive: {
    backgroundColor: theme.accent,
  },
  menuLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  menuActionInRow: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: theme.controlHeightSmall,
    minHeight: theme.controlHeightSmall,
  },
  menuActionEdge: {
    position: 'absolute',
    top: 0,
    end: 0,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: theme.controlHeightSmall,
    minHeight: theme.controlHeightSmall,
  },
  badge: {
    minWidth: theme.controlHeightExtraSmall,
    minHeight: theme.controlHeightExtraSmall,
    paddingHorizontal: theme.actionGap,
    borderRadius: theme.radiusMedium,
    borderWidth: BORDER_WIDTH,
    borderColor: theme.border,
    backgroundColor: theme.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
    minHeight: theme.controlHeightSmall,
    paddingHorizontal: theme.fieldPaddingHorizontal,
  },
  skeletonBar: {
    height: theme.labelSize,
    width: skeletonBarWidth,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.border,
  },
  skeletonSquare: {
    width: theme.controlHeightExtraSmall,
    height: theme.controlHeightExtraSmall,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.border,
  },
  subButtonMedium: {
    minHeight: theme.controlHeightSmall,
  },
  subButtonSmall: {
    minHeight: theme.controlHeightExtraSmall,
  },
  subLabelMedium: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
  subLabelSmall: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  dualTier: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  iconRail: {
    width: iconRailWidth,
    alignSelf: 'stretch',
    flexDirection: 'column',
    alignItems: 'center',
    gap: theme.actionGap,
    paddingVertical: theme.actionGap,
    backgroundColor: theme.secondary,
  },
  railMark: {
    alignItems: 'center',
    justifyContent: 'center',
    width: theme.controlHeight,
    height: theme.controlHeight,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.transparent,
  },
  railMarkChosen: {
    backgroundColor: theme.background,
  },
  railMarkLabel: {
    color: theme.secondaryForeground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
})

type SidebarWidthLook =
  | (typeof looks)['widthExpanded']
  | (typeof looks)['widthOffcanvas']
  | (typeof looks)['widthIcon']

type SidebarVariantLook =
  | (typeof looks)['variantSidebar']
  | (typeof looks)['variantFramed']

type SidebarSideLook = (typeof looks)['sideLeft'] | (typeof looks)['sideRight']

type SidebarPhoneSideLook =
  | (typeof looks)['phoneSideLeft']
  | (typeof looks)['phoneSideRight']

type MenuButtonVariantLook =
  | (typeof looks)['menuButtonDefault']
  | (typeof looks)['menuButtonOutline']

type MenuButtonSizeLook =
  | (typeof looks)['menuButtonSizeDefault']
  | (typeof looks)['menuButtonSizeSmall']
  | (typeof looks)['menuButtonSizeLarge']

type SubButtonSizeLook =
  | (typeof looks)['subButtonMedium']
  | (typeof looks)['subButtonSmall']

type SubButtonLabelLook =
  | (typeof looks)['subLabelMedium']
  | (typeof looks)['subLabelSmall']

type MenuActionPlace =
  | (typeof looks)['menuActionInRow']
  | (typeof looks)['menuActionEdge']

function readOpenFlag(
  passedOpen: boolean | undefined,
  storedOpen: boolean,
): boolean {
  const isControlled = passedOpen != null

  if (isControlled) {
    return passedOpen
  }

  return storedOpen
}

function pickSidebarOpenness(isOpen: boolean): SidebarOpenness {
  const isExpanded = isOpen

  if (isExpanded) {
    return 'expanded'
  }

  return 'collapsed'
}

function pickWidthWhenOpen(
  isOpen: boolean,
  collapsedLook: SidebarWidthLook,
): SidebarWidthLook {
  const isExpanded = isOpen

  if (isExpanded) {
    return looks.widthExpanded
  }

  return collapsedLook
}

function pickSidebarWidthLook(
  collapsible: SidebarCollapsible,
  isOpen: boolean,
): SidebarWidthLook {
  switch (collapsible) {
    case 'none':
      return looks.widthExpanded

    case 'offcanvas':
      return pickWidthWhenOpen(isOpen, looks.widthOffcanvas)

    case 'icon':
      return pickWidthWhenOpen(isOpen, looks.widthIcon)
  }
}

function pickSidebarVariantLook(variant: SidebarVariant): SidebarVariantLook {
  switch (variant) {
    case 'sidebar':
      return looks.variantSidebar

    case 'floating':
      return looks.variantFramed

    case 'inset':
      return looks.variantFramed
  }
}

function pickSidebarShell(layout: SidebarLayout): SidebarShell {
  switch (layout) {
    case 'simple':
      return 'column'

    case 'sectionDividers':
      return 'column'

    case 'sectionSubheadings':
      return 'column'

    case 'dualTier':
      return 'railBesideColumn'

    case 'slim':
      return 'railOnly'
  }
}

function pickRailMarkLook(isChosen: boolean): StyleProp<ViewStyle> {
  const isCurrent = isChosen

  if (isCurrent) {
    return [looks.railMark, looks.railMarkChosen]
  }

  return looks.railMark
}

function pickSidebarSideLook(side: SidebarSide): SidebarSideLook {
  switch (side) {
    case 'left':
      return looks.sideLeft

    case 'right':
      return looks.sideRight
  }
}

function pickPhoneSideLook(side: SidebarSide): SidebarPhoneSideLook {
  switch (side) {
    case 'left':
      return looks.phoneSideLeft

    case 'right':
      return looks.phoneSideRight
  }
}

function pickMenuButtonVariantLook(
  variant: SidebarMenuButtonVariant,
): MenuButtonVariantLook {
  switch (variant) {
    case 'default':
      return looks.menuButtonDefault

    case 'outline':
      return looks.menuButtonOutline
  }
}

function pickMenuButtonSizeLook(
  size: SidebarMenuButtonSize,
): MenuButtonSizeLook {
  switch (size) {
    case 'default':
      return looks.menuButtonSizeDefault

    case 'sm':
      return looks.menuButtonSizeSmall

    case 'lg':
      return looks.menuButtonSizeLarge
  }
}

function pickMenuButtonLook(
  variantLook: MenuButtonVariantLook,
  sizeLook: MenuButtonSizeLook,
  isActive: boolean,
  style: StyleProp<ViewStyle>,
): StyleProp<ViewStyle> {
  const isChosen = isActive

  if (isChosen) {
    return [
      looks.menuButton,
      variantLook,
      sizeLook,
      looks.menuButtonActive,
      style,
    ]
  }

  return [looks.menuButton, variantLook, sizeLook, style]
}

function pickSubButtonSizeLook(
  size: SidebarMenuSubButtonSize,
): SubButtonSizeLook {
  switch (size) {
    case 'md':
      return looks.subButtonMedium

    case 'sm':
      return looks.subButtonSmall
  }
}

function pickSubButtonLabelLook(
  size: SidebarMenuSubButtonSize,
): SubButtonLabelLook {
  switch (size) {
    case 'md':
      return looks.subLabelMedium

    case 'sm':
      return looks.subLabelSmall
  }
}

function pickSubButtonLook(
  sizeLook: SubButtonSizeLook,
  isActive: boolean,
  style: StyleProp<ViewStyle>,
): StyleProp<ViewStyle> {
  const isChosen = isActive

  if (isChosen) {
    return [looks.menuButton, sizeLook, looks.menuButtonActive, style]
  }

  return [looks.menuButton, sizeLook, style]
}

function pickMenuActionPlace(showOnHover: boolean): MenuActionPlace {
  const staysInRow = showOnHover

  if (staysInRow) {
    return looks.menuActionInRow
  }

  return looks.menuActionEdge
}

interface SidebarPlainTextProps {
  children: ReactNode
  style: StyleProp<TextStyle>
}

function SidebarPlainText({ children, style }: SidebarPlainTextProps) {
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={style}>{children}</Text>
  }

  const isNumberChild = typeof children == 'number'

  if (isNumberChild) {
    return <Text style={style}>{children}</Text>
  }

  const isMissingChild = children == null

  if (isMissingChild) {
    return null
  }

  return children
}

export function useSidebar(): SidebarShared {
  const sidebar = useContext(sharedSidebar)

  const isMissingSidebar = sidebar == null

  if (isMissingSidebar) {
    throw new Error('useSidebar must sit inside SidebarProvider')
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
  const phoneBreakpoint = 768
  const windowWidth = Dimensions.get('window').width
  const isMobile = windowWidth < phoneBreakpoint

  const [storedOpen, setStoredOpen] = useState(defaultOpen)
  const [openMobile, setStoredMobileOpen] = useState(false)
  const isOpen = readOpenFlag(open, storedOpen)
  const openness = pickSidebarOpenness(isOpen)

  function setOpen(nextOpen: boolean) {
    const isUncontrolled = open == null

    if (isUncontrolled) {
      setStoredOpen(nextOpen)
    }

    const isMissingChange = onOpenChange == null

    if (isMissingChange) {
      return
    }

    onOpenChange(nextOpen)
  }

  function setOpenMobile(nextOpen: boolean) {
    setStoredMobileOpen(nextOpen)
  }

  function toggleSidebar() {
    const isPhone = isMobile

    if (isPhone) {
      const nextMobileOpen = openMobile == false

      setOpenMobile(nextMobileOpen)
      return
    }

    const nextOpen = isOpen == false

    setOpen(nextOpen)
  }

  const sidebar: SidebarShared = {
    state: openness,
    open: isOpen,
    setOpen,
    isMobile,
    openMobile,
    setOpenMobile,
    toggleSidebar,
  }

  return (
    <sharedSidebar.Provider value={sidebar}>
      <View style={[looks.provider, style]}>{children}</View>
    </sharedSidebar.Provider>
  )
}

interface SidebarPhoneProps {
  children: ReactNode
  side: SidebarSide
  variant: SidebarVariant
  style: StyleProp<ViewStyle>
}

function SidebarPhone({ children, side, variant, style }: SidebarPhoneProps) {
  const sidebar = useSidebar()
  const sideLook = pickPhoneSideLook(side)
  const variantLook = pickSidebarVariantLook(variant)

  function handleClosePress() {
    sidebar.setOpenMobile(false)
  }

  return (
    <Modal
      animationType="fade"
      onRequestClose={handleClosePress}
      transparent
      visible={sidebar.openMobile}
    >
      <View style={looks.phoneFrame}>
        <Pressable
          accessibilityLabel="Close"
          accessibilityRole="button"
          onPress={handleClosePress}
          style={looks.scrim}
        />

        <View style={[looks.phoneColumn, sideLook, variantLook, style]}>
          {children}
        </View>
      </View>
    </Modal>
  )
}

interface SidebarColumnProps {
  children: ReactNode
  collapsible: SidebarCollapsible
  side: SidebarSide
  variant: SidebarVariant
  style: StyleProp<ViewStyle>
}

function SidebarColumn({
  children,
  collapsible,
  side,
  variant,
  style,
}: SidebarColumnProps) {
  const sidebar = useSidebar()
  const widthLook = pickSidebarWidthLook(collapsible, sidebar.open)
  const variantLook = pickSidebarVariantLook(variant)
  const sideLook = pickSidebarSideLook(side)

  return (
    <View style={[looks.column, widthLook, variantLook, sideLook, style]}>
      {children}
    </View>
  )
}

interface SidebarRailButtonProps {
  isChosen: boolean
  mark: string
  name: string
  onRailPress?: SidebarRailPress | undefined
}

function SidebarRailButton({
  isChosen,
  mark,
  name,
  onRailPress,
}: SidebarRailButtonProps) {
  function handleRailPress() {
    const isMissingPress = onRailPress == null

    if (isMissingPress) {
      return
    }

    onRailPress(name)
  }

  const markLook = pickRailMarkLook(isChosen)

  return (
    <Pressable
      accessibilityLabel={name}
      accessibilityRole="button"
      accessibilityState={{ selected: isChosen }}
      onPress={handleRailPress}
      style={markLook}
    >
      <Text style={looks.railMarkLabel}>{mark}</Text>
    </Pressable>
  )
}

interface SidebarIconRailProps {
  chosenRailName: string | null
  marks: readonly SidebarRailMark[]
  onRailPress?: SidebarRailPress | undefined
  style?: StyleProp<ViewStyle>
}

function SidebarIconRail({
  chosenRailName,
  marks,
  onRailPress,
  style,
}: SidebarIconRailProps) {
  function showRailMark(railMark: SidebarRailMark) {
    const isChosen = railMark.name == chosenRailName

    return (
      <SidebarRailButton
        isChosen={isChosen}
        key={railMark.name}
        mark={railMark.mark}
        name={railMark.name}
        onRailPress={onRailPress}
      />
    )
  }

  return <View style={[looks.iconRail, style]}>{marks.map(showRailMark)}</View>
}

interface SidebarFrameProps {
  children: ReactNode
  collapsible: SidebarCollapsible
  side: SidebarSide
  style?: StyleProp<ViewStyle>
  variant: SidebarVariant
}

function SidebarFrame({
  children,
  collapsible,
  side,
  style,
  variant,
}: SidebarFrameProps) {
  const sidebar = useSidebar()

  const isPhone = sidebar.isMobile

  if (isPhone) {
    return (
      <SidebarPhone side={side} style={style} variant={variant}>
        {children}
      </SidebarPhone>
    )
  }

  return (
    <SidebarColumn
      collapsible={collapsible}
      side={side}
      style={style}
      variant={variant}
    >
      {children}
    </SidebarColumn>
  )
}

interface SidebarProps {
  children?: ReactNode
  side?: SidebarSide
  variant?: SidebarVariant
  collapsible?: SidebarCollapsible
  layout?: SidebarLayout
  railMarks?: readonly SidebarRailMark[]
  chosenRailName?: string | null
  onRailPress?: SidebarRailPress
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Sidebar({
  children,
  side = 'left',
  variant = 'sidebar',
  collapsible = 'offcanvas',
  layout = 'simple',
  railMarks = noRailMarks,
  chosenRailName = null,
  onRailPress,
  style,
  entrance = 'rise',
}: SidebarProps): ReactElement {
  const columnChildren = children ?? null
  const shell = pickSidebarShell(layout)

  switch (shell) {
    case 'railOnly':
      return (
        <Entrance preset={entrance}>
          <SidebarIconRail
            chosenRailName={chosenRailName}
            marks={railMarks}
            onRailPress={onRailPress}
            style={style}
          />
        </Entrance>
      )

    case 'railBesideColumn':
      return (
        <Entrance preset={entrance}>
          <View style={looks.dualTier}>
            <SidebarIconRail
              chosenRailName={chosenRailName}
              marks={railMarks}
              onRailPress={onRailPress}
            />

            <SidebarFrame
              collapsible={collapsible}
              side={side}
              style={style}
              variant={variant}
            >
              {columnChildren}
            </SidebarFrame>
          </View>
        </Entrance>
      )

    case 'column':
      return (
        <Entrance preset={entrance}>
          <SidebarFrame
            collapsible={collapsible}
            side={side}
            style={style}
            variant={variant}
          >
            {columnChildren}
          </SidebarFrame>
        </Entrance>
      )
  }
}

interface SidebarTriggerProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SidebarTrigger({ children, style }: SidebarTriggerProps) {
  const sidebar = useSidebar()

  function handleTriggerPress() {
    sidebar.toggleSidebar()
  }

  return (
    <Pressable
      accessibilityLabel={TOGGLE_SIDEBAR_LABEL}
      accessibilityRole="button"
      onPress={handleTriggerPress}
      style={[looks.trigger, style]}
    >
      <Text style={looks.triggerMark}>☰</Text>
      <SidebarPlainText style={looks.menuLabel}>{children}</SidebarPlainText>
    </Pressable>
  )
}

interface SidebarRailProps {
  style?: StyleProp<ViewStyle>
}

export function SidebarRail({ style }: SidebarRailProps) {
  const sidebar = useSidebar()

  function handleRailPress() {
    sidebar.toggleSidebar()
  }

  return (
    <Pressable
      accessibilityLabel={TOGGLE_SIDEBAR_LABEL}
      accessibilityRole="button"
      onPress={handleRailPress}
      style={[looks.rail, style]}
    />
  )
}

interface SidebarInsetProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SidebarInset({ children, style }: SidebarInsetProps) {
  return <View style={[looks.inset, style]}>{children}</View>
}

interface SidebarInputProps {
  style?: StyleProp<TextStyle>
}

export function SidebarInput({ style }: SidebarInputProps) {
  return <TextInput style={[looks.input, style]} />
}

interface SidebarHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SidebarHeader({ children, style }: SidebarHeaderProps) {
  return <View style={[looks.section, style]}>{children}</View>
}

interface SidebarFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SidebarFooter({ children, style }: SidebarFooterProps) {
  return <View style={[looks.section, style]}>{children}</View>
}

interface SidebarSeparatorProps {
  style?: StyleProp<ViewStyle>
}

export function SidebarSeparator({ style }: SidebarSeparatorProps) {
  return (
    <View
      accessibilityRole="none"
      accessible={false}
      style={[looks.separator, style]}
    />
  )
}

interface SidebarContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SidebarContent({ children, style }: SidebarContentProps) {
  return <View style={[looks.content, style]}>{children}</View>
}

interface SidebarGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SidebarGroup({ children, style }: SidebarGroupProps) {
  return <View style={[looks.group, style]}>{children}</View>
}

interface SidebarGroupLabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function SidebarGroupLabel({ children, style }: SidebarGroupLabelProps) {
  return <Text style={[looks.groupLabel, style]}>{children}</Text>
}

interface SidebarGroupActionProps {
  children: ReactNode
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

export function SidebarGroupAction({
  children,
  onPress,
  style,
}: SidebarGroupActionProps) {
  function handleActionPress() {
    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handleActionPress}
      style={[looks.groupAction, style]}
    >
      <SidebarPlainText style={looks.menuLabel}>{children}</SidebarPlainText>
    </Pressable>
  )
}

interface SidebarGroupContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SidebarGroupContent({
  children,
  style,
}: SidebarGroupContentProps) {
  return <View style={[looks.groupContent, style]}>{children}</View>
}

interface SidebarMenuProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SidebarMenu({ children, style }: SidebarMenuProps) {
  return <View style={[looks.menu, style]}>{children}</View>
}

interface SidebarMenuItemProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SidebarMenuItem({ children, style }: SidebarMenuItemProps) {
  return <View style={[looks.menuRow, style]}>{children}</View>
}

interface SidebarMenuButtonPressProps {
  accessibilityLabel: string | null
  children: ReactNode
  isActive: boolean
  labelStyle: StyleProp<TextStyle>
  onPress: () => void
  style: StyleProp<ViewStyle>
}

function SidebarMenuButtonPress({
  accessibilityLabel,
  children,
  isActive,
  labelStyle,
  onPress,
  style,
}: SidebarMenuButtonPressProps) {
  const isLabelMissing = accessibilityLabel == null

  if (isLabelMissing) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: isActive }}
        onPress={onPress}
        style={style}
      >
        <SidebarPlainText style={labelStyle}>{children}</SidebarPlainText>
      </Pressable>
    )
  }

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      onPress={onPress}
      style={style}
    >
      <SidebarPlainText style={labelStyle}>{children}</SidebarPlainText>
    </Pressable>
  )
}

interface SidebarMenuButtonProps {
  children: ReactNode
  variant?: SidebarMenuButtonVariant
  size?: SidebarMenuButtonSize
  isActive?: boolean
  tooltip?: string
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

export function SidebarMenuButton({
  children,
  variant = 'default',
  size = 'default',
  isActive = false,
  tooltip,
  onPress,
  style,
}: SidebarMenuButtonProps) {
  const variantLook = pickMenuButtonVariantLook(variant)
  const sizeLook = pickMenuButtonSizeLook(size)
  const buttonLook = pickMenuButtonLook(variantLook, sizeLook, isActive, style)
  const accessibilityLabel = tooltip ?? null

  function handleButtonPress() {
    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  return (
    <SidebarMenuButtonPress
      accessibilityLabel={accessibilityLabel}
      isActive={isActive}
      labelStyle={looks.menuLabel}
      onPress={handleButtonPress}
      style={buttonLook}
    >
      {children}
    </SidebarMenuButtonPress>
  )
}

interface SidebarMenuActionProps {
  children: ReactNode
  showOnHover?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

export function SidebarMenuAction({
  children,
  showOnHover = false,
  onPress,
  style,
}: SidebarMenuActionProps) {
  const placeLook = pickMenuActionPlace(showOnHover)

  function handleActionPress() {
    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handleActionPress}
      style={[placeLook, style]}
    >
      <SidebarPlainText style={looks.menuLabel}>{children}</SidebarPlainText>
    </Pressable>
  )
}

interface SidebarMenuBadgeProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SidebarMenuBadge({ children, style }: SidebarMenuBadgeProps) {
  return (
    <View style={[looks.badge, style]}>
      <SidebarPlainText style={looks.badgeLabel}>{children}</SidebarPlainText>
    </View>
  )
}

interface SidebarMenuSkeletonIconProps {
  showIcon: boolean
}

function SidebarMenuSkeletonIcon({ showIcon }: SidebarMenuSkeletonIconProps) {
  const isIconHidden = showIcon == false

  if (isIconHidden) {
    return null
  }

  return <View style={looks.skeletonSquare} />
}

interface SidebarMenuSkeletonProps {
  showIcon?: boolean
  style?: StyleProp<ViewStyle>
}

export function SidebarMenuSkeleton({
  showIcon = false,
  style,
}: SidebarMenuSkeletonProps) {
  return (
    <View style={[looks.skeletonRow, style]}>
      <SidebarMenuSkeletonIcon showIcon={showIcon} />
      <View style={looks.skeletonBar} />
    </View>
  )
}

interface SidebarMenuSubProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SidebarMenuSub({ children, style }: SidebarMenuSubProps) {
  return <View style={[looks.menuSub, style]}>{children}</View>
}

interface SidebarMenuSubItemProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SidebarMenuSubItem({
  children,
  style,
}: SidebarMenuSubItemProps) {
  return <View style={[looks.menuRow, style]}>{children}</View>
}

interface SidebarMenuSubButtonProps {
  children: ReactNode
  size?: SidebarMenuSubButtonSize
  isActive?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

export function SidebarMenuSubButton({
  children,
  size = 'md',
  isActive = false,
  onPress,
  style,
}: SidebarMenuSubButtonProps) {
  const sizeLook = pickSubButtonSizeLook(size)
  const labelLook = pickSubButtonLabelLook(size)
  const buttonLook = pickSubButtonLook(sizeLook, isActive, style)

  function handleSubButtonPress() {
    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  return (
    <SidebarMenuButtonPress
      accessibilityLabel={null}
      isActive={isActive}
      labelStyle={labelLook}
      onPress={handleSubButtonPress}
      style={buttonLook}
    >
      {children}
    </SidebarMenuButtonPress>
  )
}
