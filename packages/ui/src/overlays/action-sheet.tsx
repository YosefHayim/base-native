import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Modal,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useWindowBackButton } from '../hooks/use-back-button'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useFadeScale, useReducedMotion } from '../hooks/use-reduced-motion'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { useModalRoom } from './modal-room'
import { WindowBackdrop } from './window-backdrop'
import { focusWindow } from './window-focus'
import { WindowTop } from './window-top'

const ACTION_SHEET_MOTION_MILLISECONDS = 200
const PANEL_TRAVEL = 280
const DOCKED_FRAME_WIDTH = 280
const DOCKED_FRAME_HEIGHT = 400
const CHOICE_MIN_HEIGHT = 52

export type ActionSheetPress = 'cancel' | 'enabled' | 'disabled'

export type ActionSheetVariant = 'default' | 'destructive'

export interface ActionSheetPressDecision {
  closesPanel: boolean
  runsChoice: boolean
}

export function pickActionSheetPress(
  press: ActionSheetPress,
): ActionSheetPressDecision {
  switch (press) {
    case 'cancel':
      return {
        closesPanel: true,
        runsChoice: false,
      }

    case 'enabled':
      return {
        closesPanel: true,
        runsChoice: true,
      }

    case 'disabled':
      return {
        closesPanel: false,
        runsChoice: false,
      }
  }
}

interface ActionSheetOpen {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  // What a screen reader calls the sheet.
  sheetTitle: string | null
  nameSheet: (title: string | null) => void
  triggerId: string
}

interface ActionSheetProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (nextOpen: boolean) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function ActionSheet({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  style,
  entrance,
}: ActionSheetProps) {
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const [sheetTitle, setSheetTitle] = useState<string | null>(null)
  const triggerId = useId()

  const openFlags: ActionSheetOpen = {
    isOpen,
    changeOpen,
    sheetTitle,
    nameSheet: setSheetTitle,
    triggerId,
  }

  return (
    <Entrance preset={entrance} style={style}>
      <SharedActionSheetOpen value={openFlags}>
        {children}
      </SharedActionSheetOpen>
    </Entrance>
  )
}

interface ActionSheetTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

export function ActionSheetTrigger({
  children,
  label,
  style,
}: ActionSheetTriggerProps) {
  const openFlags = useActionSheetOpen()

  function handleTriggerPress() {
    openFlags.changeOpen(true)
  }

  if (style == null) {
    return (
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        nativeID={openFlags.triggerId}
        onPress={handleTriggerPress}
      >
        {children}
      </Pressable>
    )
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      nativeID={openFlags.triggerId}
      onPress={handleTriggerPress}
      style={style}
    >
      {children}
    </Pressable>
  )
}

interface ActionSheetPanelProps {
  children: ReactNode
  docked?: boolean
  style?: StyleProp<ViewStyle>
}

export function ActionSheetPanel({
  children,
  docked: isDocked = false,
  style,
}: ActionSheetPanelProps) {
  if (isDocked) {
    return <ActionSheetDock style={style}>{children}</ActionSheetDock>
  }

  return <ActionSheetOverlay style={style}>{children}</ActionSheetOverlay>
}

interface ActionSheetDockProps {
  children: ReactNode
  style: StyleProp<ViewStyle> | undefined
}

function ActionSheetDock({ children, style }: ActionSheetDockProps) {
  const styles = useStyles(createStyles)
  const openFlags = useActionSheetOpen()
  const { fade, isMounted, panelTravel } = useSlidingPanel(openFlags.isOpen)

  function handleMaskPress() {
    openFlags.changeOpen(false)
  }

  if (isMounted == false) {
    return null
  }

  return (
    <Animated.View
      inert={openFlags.isOpen == false}
      style={[styles.dockedFrame, style, { opacity: fade }]}
    >
      <WindowBackdrop onPress={handleMaskPress} style={styles.mask} />
      <Animated.View
        pointerEvents="box-none"
        style={[styles.panel, { transform: [{ translateY: panelTravel }] }]}
      >
        {children}
      </Animated.View>
    </Animated.View>
  )
}

// Comes up from below and goes back there. It stays drawn until it is gone.
function useSlidingPanel(isOpen: boolean) {
  const isMotionReduced = useReducedMotion()
  const fadeScale = useFadeScale()

  const fade = useAnimatedValue(0)
  const [isMounted, setIsMounted] = useState(false)
  const isOpenRef = useRef(isOpen)

  if (shouldMountActionSheet(isOpen, isMounted)) {
    setIsMounted(true)
  }

  useEffect(
    function slideActionSheet() {
      isOpenRef.current = isOpen

      function finishClose({ finished }: { finished: boolean }) {
        const didFinish = finished

        if (didFinish == false) {
          return
        }

        if (isOpenRef.current) {
          return
        }

        setIsMounted(false)
      }

      if (isOpen) {
        Animated.timing(fade, {
          toValue: 1,
          duration: ACTION_SHEET_MOTION_MILLISECONDS * fadeScale,
          useNativeDriver: canUseNativeDriver(),
        }).start()
        return
      }

      const hasNeverOpened = isMounted == false

      if (hasNeverOpened) {
        return
      }

      Animated.timing(fade, {
        toValue: 0,
        duration: ACTION_SHEET_MOTION_MILLISECONDS * fadeScale,
        useNativeDriver: canUseNativeDriver(),
      }).start(finishClose)
    },
    [isOpen, isMounted, fade, fadeScale],
  )

  const panelTravel = fade.interpolate({
    inputRange: [0, 1],
    outputRange: [pickPanelTravel(isMotionReduced), 0],
  })

  return { fade, isMounted, panelTravel }
}

interface ActionSheetOverlayProps {
  children: ReactNode
  style: StyleProp<ViewStyle> | undefined
}

function ActionSheetOverlay({ children, style }: ActionSheetOverlayProps) {
  const styles = useStyles(createStyles)
  const openFlags = useActionSheetOpen()
  const { fade, isMounted, panelTravel } = useSlidingPanel(openFlags.isOpen)

  function handleMaskPress() {
    openFlags.changeOpen(false)
  }

  function handleRequestClose() {
    openFlags.changeOpen(false)
  }

  const goBack = useWindowBackButton(isMounted, handleRequestClose)
  const room = useModalRoom()
  let namedBy: string | undefined

  // Without a title the sheet is called like the button that opened it.
  if (openFlags.sheetTitle == null) {
    namedBy = openFlags.triggerId
  }

  return (
    <Modal
      accessibilityLabel={openFlags.sheetTitle ?? undefined}
      animationType="none"
      aria-labelledby={namedBy}
      navigationBarTranslucent={room.coversBars}
      statusBarTranslucent={room.coversBars}
      transparent
      visible={isMounted}
      onRequestClose={goBack}
    >
      <Animated.View style={[styles.overlayFrame, { opacity: fade }]}>
        <WindowBackdrop onPress={handleMaskPress} style={styles.mask} />
        <Animated.View
          accessibilityViewIsModal
          onAccessibilityEscape={handleRequestClose}
          pointerEvents="box-none"
          ref={focusWindow}
          tabIndex={-1}
          style={[
            styles.panel,
            {
              bottom: room.bottom + room.keyboard,
              transform: [{ translateY: panelTravel }],
            },
            style,
          ]}
        >
          <WindowTop coversBars={room.coversBars}>{children}</WindowTop>
        </Animated.View>
      </Animated.View>
    </Modal>
  )
}

function pickPanelTravel(isMotionReduced: boolean): number {
  if (isMotionReduced) {
    return 0
  }

  return PANEL_TRAVEL
}

interface ActionSheetGroupProps {
  children: ReactNode
  title?: string
  description?: string
  style?: StyleProp<ViewStyle>
}

export function ActionSheetGroup({
  children,
  title,
  description,
  style,
}: ActionSheetGroupProps) {
  const styles = useStyles(createStyles)
  const headingTitle = title ?? null
  const headingDescription = description ?? null

  return (
    <View style={[styles.group, style]}>
      <ActionSheetHeading
        description={headingDescription}
        title={headingTitle}
      />
      {children}
    </View>
  )
}

interface ActionSheetHeadingProps {
  title: string | null
  description: string | null
}

function ActionSheetHeading({ title, description }: ActionSheetHeadingProps) {
  const styles = useStyles(createStyles)

  if (title == null && description == null) {
    return null
  }

  return (
    <View style={styles.heading}>
      <ActionSheetHeadingTitle title={title} />
      <ActionSheetHeadingDescription description={description} />
    </View>
  )
}

interface ActionSheetHeadingTitleProps {
  title: string | null
}

function ActionSheetHeadingTitle({ title }: ActionSheetHeadingTitleProps) {
  const styles = useStyles(createStyles)
  const { nameSheet } = useActionSheetOpen()

  useEffect(
    function nameSheetAfterTitle() {
      if (title == null) {
        return
      }

      nameSheet(title)

      return function forgetName() {
        nameSheet(null)
      }
    },
    [title, nameSheet],
  )

  if (title == null) {
    return null
  }

  return (
    <Text accessibilityRole="header" style={styles.headingTitle}>
      {title}
    </Text>
  )
}

interface ActionSheetHeadingDescriptionProps {
  description: string | null
}

function ActionSheetHeadingDescription({
  description,
}: ActionSheetHeadingDescriptionProps) {
  const styles = useStyles(createStyles)

  if (description == null) {
    return null
  }

  return <Text style={styles.headingDescription}>{description}</Text>
}

interface ActionSheetChoiceProps {
  label: string
  variant?: ActionSheetVariant
  disabled?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

export function ActionSheetChoice({
  label,
  variant = 'default',
  disabled: isDisabled = false,
  onPress,
  style,
}: ActionSheetChoiceProps) {
  const styles = useStyles(createStyles)
  const openFlags = useActionSheetOpen()
  const labelLook = pickChoiceLabelLook(variant, styles)

  function runChoicePress() {
    if (onPress == null) {
      return
    }

    onPress()
  }

  function handleChoicePress() {
    const press = pickChoicePress(isDisabled)
    const decision = pickActionSheetPress(press)

    if (decision.runsChoice) {
      runChoicePress()
    }

    if (decision.closesPanel) {
      openFlags.changeOpen(false)
    }
  }

  function pickChoiceFace({ pressed }: PressableStateCallbackType) {
    if (isDisabled) {
      return [styles.choice, styles.choiceDisabled, style]
    }

    if (pressed) {
      return [styles.choice, styles.pressedPlate, style]
    }

    return [styles.choice, style]
  }

  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={isDisabled}
      disabled={isDisabled}
      onPress={handleChoicePress}
      style={pickChoiceFace}
    >
      <Text style={labelLook}>{label}</Text>
      <View style={styles.choiceLine} />
    </Pressable>
  )
}

interface ActionSheetCancelProps {
  label: string
  style?: StyleProp<ViewStyle>
}

export function ActionSheetCancel({ label, style }: ActionSheetCancelProps) {
  const styles = useStyles(createStyles)
  const openFlags = useActionSheetOpen()

  function handleCancelPress() {
    const decision = pickActionSheetPress('cancel')

    if (decision.closesPanel == false) {
      return
    }

    openFlags.changeOpen(false)
  }

  function pickCancelFace({ pressed }: PressableStateCallbackType) {
    if (pressed) {
      return [styles.cancel, styles.pressedPlate, style]
    }

    return [styles.cancel, style]
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handleCancelPress}
      style={pickCancelFace}
    >
      <Text style={styles.cancelLabel}>{label}</Text>
    </Pressable>
  )
}

const CHOICES_MAX_WIDTH = 480

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    dockedFrame: {
      width: DOCKED_FRAME_WIDTH,
      height: DOCKED_FRAME_HEIGHT,
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    overlayFrame: {
      flex: 1,
    },
    mask: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.scrim,
    },
    panel: {
      zIndex: 1,
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      gap: design.actionGap,
      paddingHorizontal: design.dialogGap,
      paddingBottom: design.dialogGap,
      outlineWidth: 0,
    },
    group: {
      width: '100%',
      maxWidth: CHOICES_MAX_WIDTH,
      alignSelf: 'center',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusPanel,
      backgroundColor: design.background,
    },
    heading: {
      alignItems: 'center',
      gap: design.captionGap,
      paddingHorizontal: design.buttonPaddingHorizontal,
      paddingVertical: design.buttonPaddingSmall,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: design.border,
    },
    headingTitle: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
      textAlign: 'center',
    },
    headingDescription: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
    choice: {
      width: '100%',
      minHeight: CHOICE_MIN_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: design.buttonPaddingHorizontal,
      backgroundColor: design.background,
      ...drawInsideRing(design.radiusPanel),
    },
    // Apart from the choice, so the round corners of its ring don't bend it.
    choiceLine: {
      position: 'absolute',
      start: 0,
      end: 0,
      bottom: 0,
      height: StyleSheet.hairlineWidth,
      backgroundColor: design.border,
    },
    pressedPlate: {
      backgroundColor: design.accent,
    },
    choiceDisabled: {
      opacity: design.disabledOpacity,
    },
    choiceLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    destructiveLabel: {
      color: design.destructiveInk,
    },
    cancel: {
      width: '100%',
      maxWidth: CHOICES_MAX_WIDTH,
      alignSelf: 'center',
      minHeight: CHOICE_MIN_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: design.buttonPaddingHorizontal,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusPanel,
      backgroundColor: design.background,
      // Outside the ring would lie on the dimmed page and hardly show.
      ...drawInsideRing(design.radiusPanel),
    },
    cancelLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickChoicePress(isDisabled: boolean): ActionSheetPress {
  if (isDisabled) {
    return 'disabled'
  }

  return 'enabled'
}

function pickChoiceLabelLook(tone: ActionSheetVariant, styles: Styles) {
  switch (tone) {
    case 'default':
      return styles.choiceLabel

    case 'destructive':
      return [styles.choiceLabel, styles.destructiveLabel]
  }
}

function shouldMountActionSheet(isOpen: boolean, isMounted: boolean) {
  if (isOpen == false) {
    return false
  }

  if (isMounted) {
    return false
  }

  return true
}

function useActionSheetOpen(): ActionSheetOpen {
  const openFlags = useContext(SharedActionSheetOpen)

  if (openFlags == null) {
    throw new Error('Action sheet parts must sit inside ActionSheet')
  }

  return openFlags
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const SharedActionSheetOpen = createContext<ActionSheetOpen | null>(null)

prepareStyles(createStyles)
