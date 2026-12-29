// Follows the open source component of Untitled UI under the MIT License.
// Copyright (c) 2025 Untitled UI. Keep this note and the full license with it:
// https://github.com/touchmade/touchmade/blob/main/packages/ui/licenses/untitled-ui.txt
import {
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
  useState,
} from 'react'
import {
  Modal,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type TextInputProps,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import { type Design, drawFocusRing } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { Text, TextInput } from '../design/text'
import { useWindowBackButton } from '../hooks/use-back-button'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useWords } from '../hooks/use-words'
import { MenuMark } from '../icons/marks'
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

type SidebarOpenness = 'expanded' | 'collapsed'

type SidebarSide = 'left' | 'right'

type SidebarVariant = 'sidebar' | 'floating' | 'inset'

type SidebarCollapsible = 'offcanvas' | 'icon' | 'none'

type SidebarLayout =
  'simple' | 'dualTier' | 'slim' | 'sectionDividers' | 'sectionSubheadings'

type SidebarShell = 'column' | 'railBesideColumn' | 'railOnly'

interface SidebarRailMark {
  mark: string
  name: string
}

type SidebarRailPress = (railName: string) => void

type SidebarMenuButtonVariant = 'default' | 'outline'

type SidebarMenuButtonSize = 'md' | 'sm' | 'lg'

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

type SidebarWidthLook =
  Looks['widthExpanded'] | Looks['widthOffcanvas'] | Looks['widthIcon']

type SidebarVariantLook = Looks['variantSidebar'] | Looks['variantFramed']

type SidebarSideLook = Looks['sideLeft'] | Looks['sideRight']

type SidebarPhoneSideLook = Looks['phoneSideLeft'] | Looks['phoneSideRight']

type MenuButtonVariantLook =
  Looks['menuButtonDefault'] | Looks['menuButtonOutline']

type MenuButtonSizeLook =
  | Looks['menuButtonSizeDefault']
  | Looks['menuButtonSizeSmall']
  | Looks['menuButtonSizeLarge']

type SubButtonSizeLook = Looks['subButtonMedium'] | Looks['subButtonSmall']

type SubButtonLabelLook = Looks['subLabelMedium'] | Looks['subLabelSmall']

type MenuActionPlace = Looks['menuActionInRow'] | Looks['menuActionEdge']

interface SidebarPlainTextProps {
  children: ReactNode
  style: StyleProp<TextStyle>
}

interface SidebarProviderProps {
  children: ReactNode
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (nextOpen: boolean) => void
  style?: StyleProp<ViewStyle>
}

interface SidebarPhoneProps {
  children: ReactNode
  side: SidebarSide
  variant: SidebarVariant
  style: StyleProp<ViewStyle>
}

interface SidebarColumnProps {
  children: ReactNode
  collapsible: SidebarCollapsible
  side: SidebarSide
  variant: SidebarVariant
  style: StyleProp<ViewStyle>
}

interface SidebarRailButtonProps {
  isChosen: boolean
  mark: string
  name: string
  onRailPress?: SidebarRailPress | undefined
}

interface SidebarIconRailProps {
  chosenRailName: string | null
  marks: readonly SidebarRailMark[]
  onRailPress?: SidebarRailPress | undefined
  style?: StyleProp<ViewStyle>
}

interface SidebarFrameProps {
  children: ReactNode
  collapsible: SidebarCollapsible
  side: SidebarSide
  style?: StyleProp<ViewStyle>
  variant: SidebarVariant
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

interface SidebarTriggerProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SidebarRailProps {
  style?: StyleProp<ViewStyle>
}

interface SidebarInsetProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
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

interface SidebarHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SidebarFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SidebarSeparatorProps {
  style?: StyleProp<ViewStyle>
}

interface SidebarContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SidebarGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SidebarGroupLabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface SidebarGroupActionProps {
  children: ReactNode
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface SidebarGroupContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SidebarMenuProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SidebarMenuItemProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SidebarMenuButtonPressProps {
  accessibilityLabel: string | null
  children: ReactNode
  isActive: boolean
  labelStyle: StyleProp<TextStyle>
  look: StyleProp<ViewStyle>
  onPress: () => void
  // From the app, so it comes after everything of the kit.
  style: StyleProp<ViewStyle>
}

interface SidebarMenuButtonProps {
  children: ReactNode
  variant?: SidebarMenuButtonVariant
  size?: SidebarMenuButtonSize
  active?: boolean
  tooltip?: string
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface SidebarMenuActionProps {
  children: ReactNode
  showOnHover?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface SidebarMenuBadgeProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SidebarMenuSkeletonIconProps {
  showIcon: boolean
}

interface SidebarMenuSkeletonProps {
  showIcon?: boolean
  style?: StyleProp<ViewStyle>
}

interface SidebarMenuSubProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SidebarMenuSubItemProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SidebarMenuSubButtonProps {
  children: ReactNode
  size?: SidebarMenuSubButtonSize
  active?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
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

export function SidebarProvider({
  children,
  defaultOpen = true,
  open,
  onOpenChange,
  style,
}: SidebarProviderProps) {
  const looks = useLooks(describeLooks)
  const phoneBreakpoint = 768
  const viewport = useWindowDimensions()
  const isMobile = viewport.width < phoneBreakpoint

  const { isOpen, changeOpen: setOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const [openMobile, setStoredMobileOpen] = useState(false)
  const openness = pickSidebarOpenness(isOpen)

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

function SidebarPhone({ children, side, variant, style }: SidebarPhoneProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const words = useWords('sidebar', englishWords)
  const sidebar = useSidebar()
  const sideLook = pickPhoneSideLook(side, looks)
  const variantLook = pickSidebarVariantLook(variant, looks)
  const room = useModalRoom()
  const barsLook = pickBarsLook(side, room)

  function handleClosePress() {
    sidebar.setOpenMobile(false)
  }

  const goBack = useWindowBackButton(sidebar.openMobile, handleClosePress)

  return (
    <Modal
      animationType="fade"
      navigationBarTranslucent={room.coversBars}
      onRequestClose={goBack}
      statusBarTranslucent={room.coversBars}
      transparent
      visible={sidebar.openMobile}
    >
      <View style={[looks.phoneFrame, { bottom: room.keyboard }]}>
        <Pressable
          accessibilityLabel={words.close}
          accessibilityRole="button"
          onPress={handleClosePress}
          style={looks.scrim}
        />

        <TravellingMarkRoom
          markStyle={looks.menuButtonActive}
          radius={design.radiusMedium}
          style={[looks.phoneColumn, sideLook, variantLook, barsLook, style]}
        >
          <WindowTop coversBars={room.coversBars}>{children}</WindowTop>
        </TravellingMarkRoom>
      </View>
    </Modal>
  )
}

function SidebarColumn({
  children,
  collapsible,
  side,
  variant,
  style,
}: SidebarColumnProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const sidebar = useSidebar()
  const widthLook = pickSidebarWidthLook(collapsible, sidebar.open, looks)
  const variantLook = pickSidebarVariantLook(variant, looks)
  const sideLook = pickSidebarSideLook(side, looks)

  return (
    <TravellingMarkRoom
      markStyle={looks.menuButtonActive}
      radius={design.radiusMedium}
      style={[looks.column, widthLook, variantLook, sideLook, style]}
    >
      {children}
    </TravellingMarkRoom>
  )
}

function SidebarRailButton({
  isChosen,
  mark,
  name,
  onRailPress,
}: SidebarRailButtonProps) {
  const looks = useLooks(describeLooks)

  function handleRailPress() {
    const isMissingPress = onRailPress == null

    if (isMissingPress) {
      return
    }

    onRailPress(name)
  }

  const { stopRef, hasOwnMark } = useMarkStop(isChosen)
  const markLook = pickRailMarkLook(hasOwnMark, looks)

  return (
    <Pressable
      accessibilityLabel={name}
      accessibilityRole="button"
      accessibilityState={{ selected: isChosen }}
      onPress={handleRailPress}
      ref={stopRef}
      style={markLook}
    >
      <Text style={looks.railMarkLabel}>{mark}</Text>
    </Pressable>
  )
}

function SidebarIconRail({
  chosenRailName,
  marks,
  onRailPress,
  style,
}: SidebarIconRailProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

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

  return (
    <TravellingMarkRoom
      markStyle={looks.railMarkChosen}
      radius={design.radiusMedium}
      style={[looks.iconRail, style]}
    >
      {marks.map(showRailMark)}
    </TravellingMarkRoom>
  )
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
}: SidebarProps): ReactElement {
  const looks = useLooks(describeLooks)
  const columnChildren = children ?? null
  const shell = pickSidebarShell(layout)

  switch (shell) {
    case 'railOnly':
      return (
        <Entrance preset={entrance}>
          <SidebarIconRail
            chosenRailName={selectedRailName}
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
              chosenRailName={selectedRailName}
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

export function SidebarTrigger({ children, style }: SidebarTriggerProps) {
  const words = useWords('sidebar', englishWords)
  const looks = useLooks(describeLooks)
  const sidebar = useSidebar()

  function handleTriggerPress() {
    sidebar.toggleSidebar()
  }

  return (
    <Pressable
      accessibilityLabel={words.toggleSidebar}
      accessibilityRole="button"
      onPress={handleTriggerPress}
      style={[looks.trigger, style]}
    >
      <MenuMark />
      <SidebarPlainText style={looks.menuLabel}>{children}</SidebarPlainText>
    </Pressable>
  )
}

export function SidebarRail({ style }: SidebarRailProps) {
  const words = useWords('sidebar', englishWords)
  const looks = useLooks(describeLooks)
  const sidebar = useSidebar()

  function handleRailPress() {
    sidebar.toggleSidebar()
  }

  return (
    <Pressable
      accessibilityLabel={words.toggleSidebar}
      accessibilityRole="button"
      onPress={handleRailPress}
      style={[looks.rail, style]}
    />
  )
}

export function SidebarInset({ children, style }: SidebarInsetProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.inset, style]}>{children}</View>
}

export function SidebarInput({ style, ...writing }: SidebarInputProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  return (
    <TextInput
      focusedLook={looks.inputFocused}
      placeholderTextColor={design.mutedForeground}
      style={[looks.input, style]}
      {...writing}
    />
  )
}

export function SidebarHeader({ children, style }: SidebarHeaderProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.section, style]}>{children}</View>
}

export function SidebarFooter({ children, style }: SidebarFooterProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.section, style]}>{children}</View>
}

export function SidebarSeparator({ style }: SidebarSeparatorProps) {
  const looks = useLooks(describeLooks)

  return (
    <View
      accessibilityRole="none"
      accessible={false}
      style={[looks.separator, style]}
    />
  )
}

export function SidebarContent({ children, style }: SidebarContentProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.content, style]}>{children}</View>
}

export function SidebarGroup({ children, style }: SidebarGroupProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.group, style]}>{children}</View>
}

export function SidebarGroupLabel({ children, style }: SidebarGroupLabelProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.groupLabel, style]}>{children}</Text>
}

export function SidebarGroupAction({
  children,
  onPress,
  style,
}: SidebarGroupActionProps) {
  const looks = useLooks(describeLooks)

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

export function SidebarGroupContent({
  children,
  style,
}: SidebarGroupContentProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.groupContent, style]}>{children}</View>
}

export function SidebarMenu({ children, style }: SidebarMenuProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.menu, style]}>{children}</View>
}

export function SidebarMenuItem({ children, style }: SidebarMenuItemProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.menuRow, style]}>{children}</View>
}

function SidebarMenuButtonPress({
  accessibilityLabel,
  children,
  isActive,
  labelStyle,
  look,
  onPress,
  style,
}: SidebarMenuButtonPressProps) {
  const looks = useLooks(describeLooks)
  const { stopRef, hasOwnMark } = useMarkStop(isActive)
  const isLabelMissing = accessibilityLabel == null
  const activeLook = pickActiveLook(isActive, hasOwnMark, looks)

  function pickPressLook({ pressed }: PressableStateCallbackType) {
    if (pressed) {
      return [look, activeLook, style, looks.pressed]
    }

    return [look, activeLook, style]
  }

  if (isLabelMissing) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: isActive }}
        onPress={onPress}
        ref={stopRef}
        style={pickPressLook}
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
      ref={stopRef}
      style={pickPressLook}
    >
      <SidebarPlainText style={labelStyle}>{children}</SidebarPlainText>
    </Pressable>
  )
}

export function SidebarMenuButton({
  children,
  variant = 'default',
  size = 'md',
  active: isActive = false,
  tooltip,
  onPress,
  style,
}: SidebarMenuButtonProps) {
  const looks = useLooks(describeLooks)
  const variantLook = pickMenuButtonVariantLook(variant, looks)
  const sizeLook = pickMenuButtonSizeLook(size, looks)
  const buttonLook = [looks.menuButton, variantLook, sizeLook]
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
      look={buttonLook}
      onPress={handleButtonPress}
      style={style}
    >
      {children}
    </SidebarMenuButtonPress>
  )
}

export function SidebarMenuAction({
  children,
  showOnHover = false,
  onPress,
  style,
}: SidebarMenuActionProps) {
  const looks = useLooks(describeLooks)
  const placeLook = pickMenuActionPlace(showOnHover, looks)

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

export function SidebarMenuBadge({ children, style }: SidebarMenuBadgeProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={[looks.badge, style]}>
      <SidebarPlainText style={looks.badgeLabel}>{children}</SidebarPlainText>
    </View>
  )
}

function SidebarMenuSkeletonIcon({ showIcon }: SidebarMenuSkeletonIconProps) {
  const looks = useLooks(describeLooks)
  const isIconHidden = showIcon == false

  if (isIconHidden) {
    return null
  }

  return <View style={looks.skeletonSquare} />
}

export function SidebarMenuSkeleton({
  showIcon = false,
  style,
}: SidebarMenuSkeletonProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={[looks.skeletonRow, style]}>
      <SidebarMenuSkeletonIcon showIcon={showIcon} />
      <View style={looks.skeletonBar} />
    </View>
  )
}

export function SidebarMenuSub({ children, style }: SidebarMenuSubProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.menuSub, style]}>{children}</View>
}

export function SidebarMenuSubItem({
  children,
  style,
}: SidebarMenuSubItemProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.menuRow, style]}>{children}</View>
}

export function SidebarMenuSubButton({
  children,
  size = 'md',
  active: isActive = false,
  onPress,
  style,
}: SidebarMenuSubButtonProps) {
  const looks = useLooks(describeLooks)
  const sizeLook = pickSubButtonSizeLook(size, looks)
  const labelLook = pickSubButtonLabelLook(size, looks)
  const buttonLook = [looks.menuButton, sizeLook]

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
      look={buttonLook}
      onPress={handleSubButtonPress}
      style={style}
    >
      {children}
    </SidebarMenuButtonPress>
  )
}

const BORDER_WIDTH = 1
const SIDEBAR_EXPANDED_WIDTH = 256
const SIDEBAR_LAYER = 1

const collapsedOffcanvasWidth = 0
const sidebarIconWidth = 48
const iconRailWidth = 64
const sidebarRailWidth = 16
const skeletonBarWidth = '70%'

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    provider: {
      flexDirection: 'row',
      position: 'relative',
      alignItems: 'stretch',
      width: '100%',
    },
    column: {
      flexGrow: 1,
      flexDirection: 'column',
      overflow: 'hidden',
      backgroundColor: design.sidebar,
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
      backgroundColor: design.sidebar,
    },
    variantFramed: {
      borderRadius: design.radiusMedium,
      borderWidth: BORDER_WIDTH,
      borderColor: design.border,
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
      backgroundColor: design.scrim,
    },
    phoneColumn: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: SIDEBAR_EXPANDED_WIDTH,
      flexDirection: 'column',
      overflow: 'hidden',
      zIndex: SIDEBAR_LAYER,
      backgroundColor: design.sidebar,
    },
    phoneSideLeft: {
      start: 0,
    },
    phoneSideRight: {
      end: 0,
    },
    pressed: {
      opacity: 0.6,
    },
    trigger: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
      minWidth: design.controlHeight,
      minHeight: design.controlHeight,
    },
    rail: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      end: 0,
      width: sidebarRailWidth,
      zIndex: SIDEBAR_LAYER,
      borderEndWidth: BORDER_WIDTH,
      borderEndColor: design.border,
    },
    inset: {
      flex: 1,
      flexDirection: 'column',
      backgroundColor: design.background,
    },
    inputFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    input: {
      height: design.controlHeightSmall,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderRadius: design.radiusMedium,
      borderWidth: BORDER_WIDTH,
      borderColor: design.input,
      backgroundColor: design.background,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    section: {
      flexDirection: 'column',
      gap: design.actionGap,
      padding: design.actionGap,
    },
    content: {
      flex: 1,
      flexDirection: 'column',
      gap: design.actionGap,
      padding: design.actionGap,
    },
    group: {
      flexDirection: 'column',
      gap: design.captionGap,
      padding: design.actionGap,
    },
    groupLabel: {
      paddingHorizontal: design.fieldPaddingHorizontal,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    groupAction: {
      alignSelf: 'flex-start',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: design.controlHeightSmall,
      minHeight: design.controlHeightSmall,
    },
    groupContent: {
      flexDirection: 'column',
    },
    menu: {
      flexDirection: 'column',
      gap: design.captionGap,
      width: '100%',
    },
    menuRow: {
      flexDirection: 'row',
      alignItems: 'center',
      width: '100%',
    },
    menuSub: {
      flexDirection: 'column',
      gap: design.captionGap,
      marginStart: design.actionGap,
      paddingStart: design.actionGap,
      borderStartWidth: BORDER_WIDTH,
      borderStartColor: design.border,
    },
    separator: {
      height: BORDER_WIDTH,
      width: '100%',
      backgroundColor: design.border,
    },
    menuButton: {
      flexGrow: 1,
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: design.radiusMedium,
      paddingHorizontal: design.fieldPaddingHorizontal,
      gap: design.actionGap,
    },
    menuButtonDefault: {
      backgroundColor: design.transparent,
    },
    menuButtonOutline: {
      backgroundColor: design.background,
      borderWidth: BORDER_WIDTH,
      borderColor: design.border,
    },
    menuButtonSizeDefault: {
      minHeight: design.controlHeightSmall,
    },
    menuButtonSizeSmall: {
      minHeight: design.controlHeightExtraSmall,
    },
    menuButtonSizeLarge: {
      minHeight: design.controlHeightLarge,
    },
    menuButtonActive: {
      backgroundColor: design.accent,
    },
    menuLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    menuActionInRow: {
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: design.controlHeightSmall,
      minHeight: design.controlHeightSmall,
    },
    menuActionEdge: {
      position: 'absolute',
      top: 0,
      end: 0,
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: design.controlHeightSmall,
      minHeight: design.controlHeightSmall,
    },
    badge: {
      minWidth: design.controlHeightExtraSmall,
      minHeight: design.controlHeightExtraSmall,
      paddingHorizontal: design.actionGap,
      borderRadius: design.radiusMedium,
      borderWidth: BORDER_WIDTH,
      borderColor: design.border,
      backgroundColor: design.background,
      alignItems: 'center',
      justifyContent: 'center',
    },
    badgeLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    skeletonRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      minHeight: design.controlHeightSmall,
      paddingHorizontal: design.fieldPaddingHorizontal,
    },
    skeletonBar: {
      height: design.labelSize,
      width: skeletonBarWidth,
      borderRadius: design.radiusMedium,
      backgroundColor: design.border,
    },
    skeletonSquare: {
      width: design.controlHeightExtraSmall,
      height: design.controlHeightExtraSmall,
      borderRadius: design.radiusMedium,
      backgroundColor: design.border,
    },
    subButtonMedium: {
      minHeight: design.controlHeightSmall,
    },
    subButtonSmall: {
      minHeight: design.controlHeightExtraSmall,
    },
    subLabelMedium: {
      color: design.foreground,
      fontSize: design.bodySize,
    },
    subLabelSmall: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    dualTier: {
      flexGrow: 1,
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    iconRail: {
      width: iconRailWidth,
      alignSelf: 'stretch',
      flexDirection: 'column',
      alignItems: 'center',
      gap: design.actionGap,
      paddingVertical: design.actionGap,
      backgroundColor: design.secondary,
    },
    railMark: {
      alignItems: 'center',
      justifyContent: 'center',
      width: design.controlHeight,
      height: design.controlHeight,
      borderRadius: design.radiusMedium,
      backgroundColor: design.transparent,
    },
    railMarkChosen: {
      backgroundColor: design.background,
    },
    railMarkLabel: {
      color: design.secondaryForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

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
  looks: Looks,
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
  looks: Looks,
): SidebarWidthLook {
  switch (collapsible) {
    case 'none':
      return looks.widthExpanded

    case 'offcanvas':
      return pickWidthWhenOpen(isOpen, looks.widthOffcanvas, looks)

    case 'icon':
      return pickWidthWhenOpen(isOpen, looks.widthIcon, looks)
  }
}

function pickSidebarVariantLook(
  variant: SidebarVariant,
  looks: Looks,
): SidebarVariantLook {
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

function pickRailMarkLook(
  isChosen: boolean,
  looks: Looks,
): StyleProp<ViewStyle> {
  const isCurrent = isChosen

  if (isCurrent) {
    return [looks.railMark, looks.railMarkChosen]
  }

  return looks.railMark
}

function pickSidebarSideLook(side: SidebarSide, looks: Looks): SidebarSideLook {
  switch (side) {
    case 'left':
      return looks.sideLeft

    case 'right':
      return looks.sideRight
  }
}

function pickPhoneSideLook(
  side: SidebarSide,
  looks: Looks,
): SidebarPhoneSideLook {
  switch (side) {
    case 'left':
      return looks.phoneSideLeft

    case 'right':
      return looks.phoneSideRight
  }
}

function pickMenuButtonVariantLook(
  variant: SidebarMenuButtonVariant,
  looks: Looks,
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
  looks: Looks,
): MenuButtonSizeLook {
  switch (size) {
    case 'md':
      return looks.menuButtonSizeDefault

    case 'sm':
      return looks.menuButtonSizeSmall

    case 'lg':
      return looks.menuButtonSizeLarge
  }
}

function pickActiveLook(isActive: boolean, hasOwnMark: boolean, looks: Looks) {
  if (hasOwnMark) {
    return looks.menuButtonActive
  }

  // The mark on its way here lies behind the button and must stay visible.
  if (isActive) {
    return looks.menuButtonDefault
  }

  return null
}

function pickSubButtonSizeLook(
  size: SidebarMenuSubButtonSize,
  looks: Looks,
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
  looks: Looks,
): SubButtonLabelLook {
  switch (size) {
    case 'md':
      return looks.subLabelMedium

    case 'sm':
      return looks.subLabelSmall
  }
}

function pickMenuActionPlace(
  showOnHover: boolean,
  looks: Looks,
): MenuActionPlace {
  const staysInRow = showOnHover

  if (staysInRow) {
    return looks.menuActionInRow
  }

  return looks.menuActionEdge
}

export function useSidebar(): SidebarShared {
  const sidebar = useContext(sharedSidebar)

  const isMissingSidebar = sidebar == null

  if (isMissingSidebar) {
    throw new Error('useSidebar must sit inside SidebarProvider')
  }

  return sidebar
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedSidebar = createContext<SidebarShared | null>(null)
const noRailMarks: readonly SidebarRailMark[] = []

prepareLooks(describeLooks)
