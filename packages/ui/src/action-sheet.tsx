import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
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
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { useControlledOpen } from './use-controlled-open'
import { useReducedMotion } from './use-reduced-motion'

const ACTION_SHEET_MOTION_MILLISECONDS = 200
const PANEL_TRAVEL = 280
const DOCKED_FRAME_WIDTH = 280
const DOCKED_FRAME_HEIGHT = 400
const PANEL_LAYER = 1
const CHOICE_MIN_HEIGHT = 52

export type ActionSheetPress = 'cancel' | 'enabled' | 'disabled'

export type ActionSheetTone = 'plain' | 'destructive'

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
}

interface ActionSheetProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (nextOpen: boolean) => void
  children: ReactNode
  entrance?: EntrancePreset
}

export function ActionSheet({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  entrance = 'rise',
}: ActionSheetProps) {
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  const openFlags: ActionSheetOpen = {
    isOpen,
    changeOpen,
  }

  return (
    <Entrance preset={entrance}>
      <sharedActionSheetOpen.Provider value={openFlags}>
        {children}
      </sharedActionSheetOpen.Provider>
    </Entrance>
  )
}

interface ActionSheetTriggerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function ActionSheetTrigger({
  children,
  style,
}: ActionSheetTriggerProps) {
  const openFlags = useActionSheetOpen()

  function handleTriggerPress() {
    openFlags.changeOpen(true)
  }

  const isStyleMissing = style == null

  if (isStyleMissing) {
    return (
      <Pressable accessibilityRole="button" onPress={handleTriggerPress}>
        {children}
      </Pressable>
    )
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handleTriggerPress}
      style={style}
    >
      {children}
    </Pressable>
  )
}

interface ActionSheetPanelProps {
  children: ReactNode
  isDocked?: boolean
}

export function ActionSheetPanel({
  children,
  isDocked = false,
}: ActionSheetPanelProps) {
  if (isDocked) {
    return <ActionSheetDock>{children}</ActionSheetDock>
  }

  return <ActionSheetOverlay>{children}</ActionSheetOverlay>
}

interface ActionSheetDockProps {
  children: ReactNode
}

function ActionSheetDock({ children }: ActionSheetDockProps) {
  const looks = useLooks(describeLooks)
  const openFlags = useActionSheetOpen()
  const isClosed = openFlags.isOpen == false

  function handleMaskPress() {
    openFlags.changeOpen(false)
  }

  if (isClosed) {
    return null
  }

  return (
    <View style={looks.dockedFrame}>
      <Pressable onPress={handleMaskPress} style={looks.mask} />
      <View pointerEvents="box-none" style={looks.panel}>
        {children}
      </View>
    </View>
  )
}

interface ActionSheetOverlayProps {
  children: ReactNode
}

function ActionSheetOverlay({ children }: ActionSheetOverlayProps) {
  const looks = useLooks(describeLooks)
  const openFlags = useActionSheetOpen()
  const isOpen = openFlags.isOpen
  const isMotionReduced = useReducedMotion()

  function createFade() {
    return new Animated.Value(0)
  }

  const [fade] = useState(createFade)
  const [isMounted, setIsMounted] = useState(false)
  const isOpenRef = useRef(isOpen)
  const isReadyToMount = shouldMountActionSheet(isOpen, isMounted)

  if (isReadyToMount) {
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

        const isStillOpen = isOpenRef.current

        if (isStillOpen) {
          return
        }

        setIsMounted(false)
      }

      const isOpening = isOpen

      if (isOpening) {
        Animated.timing(fade, {
          toValue: 1,
          duration: ACTION_SHEET_MOTION_MILLISECONDS,
          useNativeDriver: true,
        }).start()
        return
      }

      const hasNeverOpened = isMounted == false

      if (hasNeverOpened) {
        return
      }

      Animated.timing(fade, {
        toValue: 0,
        duration: ACTION_SHEET_MOTION_MILLISECONDS,
        useNativeDriver: true,
      }).start(finishClose)
    },
    [isOpen, isMounted, fade],
  )

  function handleMaskPress() {
    openFlags.changeOpen(false)
  }

  function handleRequestClose() {
    openFlags.changeOpen(false)
  }

  const panelTravel = fade.interpolate({
    inputRange: [0, 1],
    outputRange: [pickPanelTravel(isMotionReduced), 0],
  })

  return (
    <Modal
      animationType="none"
      transparent
      visible={isMounted}
      onRequestClose={handleRequestClose}
    >
      <Animated.View style={[looks.overlayFrame, { opacity: fade }]}>
        <Pressable onPress={handleMaskPress} style={looks.mask} />
        <Animated.View
          accessibilityViewIsModal
          pointerEvents="box-none"
          style={[looks.panel, { transform: [{ translateY: panelTravel }] }]}
        >
          {children}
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
}

export function ActionSheetGroup({
  children,
  title,
  description,
}: ActionSheetGroupProps) {
  const looks = useLooks(describeLooks)
  const headingTitle = title ?? null
  const headingDescription = description ?? null

  return (
    <View style={looks.group}>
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
  const looks = useLooks(describeLooks)
  const isTitleMissing = title == null
  const isDescriptionMissing = description == null
  const hasNoHeading = isTitleMissing && isDescriptionMissing

  if (hasNoHeading) {
    return null
  }

  return (
    <View style={looks.heading}>
      <ActionSheetHeadingTitle title={title} />
      <ActionSheetHeadingDescription description={description} />
    </View>
  )
}

interface ActionSheetHeadingTitleProps {
  title: string | null
}

function ActionSheetHeadingTitle({ title }: ActionSheetHeadingTitleProps) {
  const looks = useLooks(describeLooks)
  const isTitleMissing = title == null

  if (isTitleMissing) {
    return null
  }

  return (
    <Text accessibilityRole="header" style={looks.headingTitle}>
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
  const looks = useLooks(describeLooks)
  const isDescriptionMissing = description == null

  if (isDescriptionMissing) {
    return null
  }

  return <Text style={looks.headingDescription}>{description}</Text>
}

interface ActionSheetChoiceProps {
  label: string
  tone?: ActionSheetTone
  isDisabled?: boolean
  onPress?: () => void
}

export function ActionSheetChoice({
  label,
  tone = 'plain',
  isDisabled = false,
  onPress,
}: ActionSheetChoiceProps) {
  const looks = useLooks(describeLooks)
  const openFlags = useActionSheetOpen()
  const labelLook = pickChoiceLabelLook(tone, looks)

  function runChoicePress() {
    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  function handleChoicePress() {
    const press = pickChoicePress(isDisabled)
    const decision = pickActionSheetPress(press)
    const isRunningChoice = decision.runsChoice
    const isClosing = decision.closesPanel

    if (isRunningChoice) {
      runChoicePress()
    }

    if (isClosing) {
      openFlags.changeOpen(false)
    }
  }

  function pickChoiceFace({ pressed }: PressableStateCallbackType) {
    const isBlocked = isDisabled

    if (isBlocked) {
      return [looks.choice, looks.choiceDisabled]
    }

    const isPressed = pressed

    if (isPressed) {
      return [looks.choice, looks.pressedPlate]
    }

    return looks.choice
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={handleChoicePress}
      style={pickChoiceFace}
    >
      <Text style={labelLook}>{label}</Text>
    </Pressable>
  )
}

interface ActionSheetCancelProps {
  label: string
}

export function ActionSheetCancel({ label }: ActionSheetCancelProps) {
  const looks = useLooks(describeLooks)
  const openFlags = useActionSheetOpen()

  function handleCancelPress() {
    const decision = pickActionSheetPress('cancel')
    const isClosing = decision.closesPanel

    if (isClosing == false) {
      return
    }

    openFlags.changeOpen(false)
  }

  function pickCancelFace({ pressed }: PressableStateCallbackType) {
    const isPressed = pressed

    if (isPressed) {
      return [looks.cancel, looks.pressedPlate]
    }

    return looks.cancel
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handleCancelPress}
      style={pickCancelFace}
    >
      <Text style={looks.cancelLabel}>{label}</Text>
    </Pressable>
  )
}

const CHOICES_MAX_WIDTH = 480

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    dockedFrame: {
      width: DOCKED_FRAME_WIDTH,
      height: DOCKED_FRAME_HEIGHT,
      overflow: 'hidden',
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.secondary,
    },
    overlayFrame: {
      flex: 1,
    },
    mask: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.scrim,
    },
    panel: {
      zIndex: PANEL_LAYER,
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      gap: theme.actionGap,
      paddingHorizontal: theme.dialogGap,
      paddingBottom: theme.dialogGap,
    },
    group: {
      width: '100%',
      maxWidth: CHOICES_MAX_WIDTH,
      alignSelf: 'center',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusPanel,
      backgroundColor: theme.background,
    },
    heading: {
      alignItems: 'center',
      gap: theme.captionGap,
      paddingHorizontal: theme.buttonPaddingHorizontal,
      paddingVertical: theme.buttonPaddingSmall,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    headingTitle: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
      textAlign: 'center',
    },
    headingDescription: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      textAlign: 'center',
    },
    choice: {
      width: '100%',
      minHeight: CHOICE_MIN_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.buttonPaddingHorizontal,
      backgroundColor: theme.background,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    pressedPlate: {
      backgroundColor: theme.accent,
    },
    choiceDisabled: {
      opacity: theme.disabledOpacity,
    },
    choiceLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    destructiveLabel: {
      color: theme.destructive,
    },
    cancel: {
      width: '100%',
      maxWidth: CHOICES_MAX_WIDTH,
      alignSelf: 'center',
      minHeight: CHOICE_MIN_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.buttonPaddingHorizontal,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusPanel,
      backgroundColor: theme.background,
    },
    cancelLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickChoicePress(isDisabled: boolean): ActionSheetPress {
  if (isDisabled) {
    return 'disabled'
  }

  return 'enabled'
}

function pickChoiceLabelLook(tone: ActionSheetTone, looks: Looks) {
  switch (tone) {
    case 'plain':
      return looks.choiceLabel

    case 'destructive':
      return [looks.choiceLabel, looks.destructiveLabel]
  }
}

function shouldMountActionSheet(isOpen: boolean, isMounted: boolean) {
  const isClosed = isOpen == false

  if (isClosed) {
    return false
  }

  const isAlreadyMounted = isMounted

  if (isAlreadyMounted) {
    return false
  }

  return true
}

function useActionSheetOpen(): ActionSheetOpen {
  const openFlags = useContext(sharedActionSheetOpen)
  const isMissingOpen = openFlags == null

  if (isMissingOpen) {
    throw new Error('Action sheet parts must sit inside ActionSheet')
  }

  return openFlags
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedActionSheetOpen = createContext<ActionSheetOpen | null>(null)

prepareLooks(describeLooks)
