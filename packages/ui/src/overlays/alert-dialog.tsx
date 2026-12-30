import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  Modal,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextInstance,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import {
  readCardPlaces,
  ToastWindow,
  UNKNOWN_CARD,
} from '../feedback/toast-window'
import { useWindowBackButton } from '../hooks/use-back-button'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { describeButton, silenceWindow } from './floating-panel-page'
import { useModalRoom } from './modal-room'
import { focusWindow } from './window-focus'
import { WindowTop } from './window-top'

type AlertDialogContentSize = 'md' | 'sm'
type AlertDialogContentLayout = 'stacked' | 'horizontal'
type AlertDialogChoiceVariant =
  'primary' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
type AlertDialogChoiceSize = 'md' | 'sm' | 'lg'

interface AlertDialogOpen {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  // A screen reader calls the question like its title, and then reads its
  // description.
  titleId: string
  questionRef: RefObject<ViewInstance | null>
}

interface AlertDialogBodyProps {
  layout: AlertDialogContentLayout
  children: ReactNode
}

interface AlertDialogProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  entrance?: EntrancePreset
}

interface AlertDialogTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface AlertDialogOverlayProps {
  style?: StyleProp<ViewStyle>
}

interface AlertDialogContentProps {
  children: ReactNode
  size?: AlertDialogContentSize
  layout?: AlertDialogContentLayout
  style?: StyleProp<ViewStyle>
}

interface AlertDialogHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface AlertDialogFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface AlertDialogTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface AlertDialogDescriptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface AlertDialogMediaProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ChoiceLabelProps {
  children: ReactNode
  labelLook: StyleProp<TextStyle>
}

interface ClosingPressableProps {
  children: ReactNode
  onPress: (() => void) | undefined
  variant: AlertDialogChoiceVariant
  size: AlertDialogChoiceSize
  style: StyleProp<ViewStyle> | undefined
}

interface AlertDialogActionProps {
  children: ReactNode
  onPress?: () => void
  variant?: AlertDialogChoiceVariant
  size?: AlertDialogChoiceSize
  style?: StyleProp<ViewStyle>
}

interface AlertDialogCancelProps {
  children: ReactNode
  onPress?: () => void
  variant?: AlertDialogChoiceVariant
  size?: AlertDialogChoiceSize
  style?: StyleProp<ViewStyle>
}

function AlertDialogBody({
  layout,
  children,
}: AlertDialogBodyProps): ReactNode {
  const styles = useStyles(createStyles)

  switch (layout) {
    case 'horizontal':
      return (
        <>
          <View style={styles.plate} />
          <View style={styles.side}>{children}</View>
        </>
      )

    case 'stacked':
      return children
  }
}

export function AlertDialog({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  entrance,
}: AlertDialogProps) {
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const titleId = useId()
  const questionRef = useRef<ViewInstance | null>(null)

  const openFlags: AlertDialogOpen = {
    isOpen,
    changeOpen,
    titleId,
    questionRef,
  }

  return (
    <Entrance preset={entrance}>
      <SharedAlertDialogOpen value={openFlags}>
        {children}
      </SharedAlertDialogOpen>
    </Entrance>
  )
}

export function AlertDialogTrigger({
  children,
  label,
  style,
}: AlertDialogTriggerProps) {
  const styles = useStyles(createStyles)
  const openFlags = useAlertDialogOpen()

  function handleTriggerPress() {
    openFlags.changeOpen(true)
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-expanded={openFlags.isOpen}
      onPress={handleTriggerPress}
      style={[styles.trigger, style]}
    >
      {children}
    </Pressable>
  )
}

export function AlertDialogOverlay({ style }: AlertDialogOverlayProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.overlay, style]} />
}

export function AlertDialogContent({
  children,
  size = 'md',
  layout = 'stacked',
  style,
}: AlertDialogContentProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const openFlags = useAlertDialogOpen()
  const { isOpen, titleId, questionRef } = openFlags
  const room = useModalRoom()
  const goBack = useWindowBackButton(openFlags.isOpen, keepAsking)
  const widthLook = pickContentWidth(size, styles)
  const arrangement = pickContentArrangement(layout, styles)
  const [cardPlaces, setCardPlaces] = useState(UNKNOWN_CARD)

  function measureCard(event: LayoutChangeEvent) {
    setCardPlaces(readCardPlaces(event))
  }

  useLayoutEffect(
    function startOnQuestion() {
      if (isOpen) {
        focusWindow(questionRef.current)
      }
    },
    [isOpen, questionRef],
  )

  useEffect(
    function hearOneWindow() {
      if (isOpen == false) {
        return
      }

      // React Native Web names its window a dialog only after this effect.
      const nextFrame = requestAnimationFrame(function silenceOuterWindow() {
        silenceWindow(questionRef.current?.parentElement)
      })

      return function stopSilencing() {
        cancelAnimationFrame(nextFrame)
      }
    },
    [isOpen, questionRef],
  )

  return (
    <Modal
      animationType="fade"
      navigationBarTranslucent={room.coversBars}
      statusBarTranslucent={room.coversBars}
      transparent
      visible={openFlags.isOpen}
      onRequestClose={goBack}
    >
      <View style={styles.stage}>
        <AlertDialogOverlay />

        <View
          pointerEvents="box-none"
          style={[
            styles.center,
            {
              paddingTop: design.dialogGap + room.top,
              paddingBottom: design.dialogGap + room.bottom + room.keyboard,
            },
          ]}
        >
          <ToastWindow card={cardPlaces} isOpen={isOpen}>
            <View
              accessibilityViewIsModal
              aria-labelledby={titleId}
              aria-modal
              ref={questionRef}
              role="alertdialog"
              style={[styles.content, arrangement, widthLook, style]}
              tabIndex={-1}
              onLayout={measureCard}
            >
              <WindowTop coversBars={room.coversBars}>
                <AlertDialogBody layout={layout}>{children}</AlertDialogBody>
              </WindowTop>
            </View>
          </ToastWindow>
        </View>
      </View>
    </Modal>
  )
}

export function AlertDialogHeader({ children, style }: AlertDialogHeaderProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.header, style]}>{children}</View>
}

export function AlertDialogFooter({ children, style }: AlertDialogFooterProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.footer, style]}>{children}</View>
}

export function AlertDialogTitle({ children, style }: AlertDialogTitleProps) {
  const styles = useStyles(createStyles)
  const { titleId } = useAlertDialogOpen()

  return (
    <Text
      accessibilityRole="header"
      nativeID={titleId}
      style={[styles.title, style]}
    >
      {children}
    </Text>
  )
}

export function AlertDialogDescription({
  children,
  style,
}: AlertDialogDescriptionProps) {
  const styles = useStyles(createStyles)
  const { questionRef } = useAlertDialogOpen()
  const descriptionId = useId()
  const descriptionRef = useRef<TextInstance | null>(null)

  useEffect(
    function describeQuestion() {
      describeButton(questionRef.current, descriptionRef.current)
    },
    [questionRef],
  )

  return (
    <Text
      nativeID={descriptionId}
      ref={descriptionRef}
      style={[styles.description, style]}
    >
      {children}
    </Text>
  )
}

export function AlertDialogMedia({ children, style }: AlertDialogMediaProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.media, style]}>{children}</View>
}

function ChoiceLabel({ children, labelLook }: ChoiceLabelProps) {
  if (typeof children != 'string') {
    return children
  }

  return <Text style={labelLook}>{children}</Text>
}

function ClosingPressable({
  children,
  onPress,
  variant,
  size,
  style,
}: ClosingPressableProps) {
  const styles = useStyles(createStyles)
  const openFlags = useAlertDialogOpen()
  const plate = pickChoicePlate(variant, styles)
  const tone = pickChoiceLabel(variant, styles)
  const height = pickChoiceHeight(size, styles)

  const labelLook = [styles.choiceLabel, tone]
  const extraLook = style ?? null
  const choiceLook = [styles.choice, height, plate, extraLook]

  function handleChoicePress() {
    if (onPress != null) {
      onPress()
    }

    openFlags.changeOpen(false)
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handleChoicePress}
      style={choiceLook}
    >
      <ChoiceLabel labelLook={labelLook}>{children}</ChoiceLabel>
    </Pressable>
  )
}

export function AlertDialogAction({
  children,
  onPress,
  variant = 'primary',
  size = 'md',
  style,
}: AlertDialogActionProps) {
  return (
    <ClosingPressable
      onPress={onPress}
      size={size}
      style={style}
      variant={variant}
    >
      {children}
    </ClosingPressable>
  )
}

export function AlertDialogCancel({
  children,
  onPress,
  variant = 'outline',
  size = 'md',
  style,
}: AlertDialogCancelProps) {
  return (
    <ClosingPressable
      onPress={onPress}
      size={size}
      style={style}
      variant={variant}
    >
      {children}
    </ClosingPressable>
  )
}

const MEDIA_SIDE = 64
const smallContentMaxWidth = 320
const horizontalPlateWidth = 160
const DESCRIPTION_LINE_HEIGHT = 21

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    stage: {
      flex: 1,
    },
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: design.dialogGap,
    },
    overlay: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.scrim,
    },
    content: {
      width: '100%',
      gap: design.dialogGap,
      padding: design.dialogPadding,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      backgroundColor: design.background,
      boxShadow: design.dialogShadow,
      outlineWidth: 0,
    },
    contentDefault: {
      maxWidth: design.dialogMaxWidth,
    },
    contentSmall: {
      maxWidth: smallContentMaxWidth,
    },
    contentHorizontal: {
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: 0,
      padding: 0,
      overflow: 'hidden',
    },
    plate: {
      width: horizontalPlateWidth,
      backgroundColor: design.secondary,
    },
    side: {
      flex: 1,
      gap: design.dialogGap,
      padding: design.dialogPadding,
    },
    header: {
      flexDirection: 'column',
      gap: design.captionGap,
    },
    footer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      gap: design.actionGap,
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: DESCRIPTION_LINE_HEIGHT,
    },
    media: {
      alignItems: 'center',
      alignSelf: 'center',
      justifyContent: 'center',
      width: MEDIA_SIDE,
      height: MEDIA_SIDE,
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    trigger: {
      alignSelf: 'flex-start',
    },
    choice: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
      paddingHorizontal: design.buttonPaddingHorizontal,
    },
    choiceDefault: {
      backgroundColor: design.primary,
    },
    choiceDestructive: {
      backgroundColor: design.destructive,
    },
    choiceOutline: {
      backgroundColor: design.transparent,
      borderWidth: 1,
      borderColor: design.border,
    },
    choiceSecondary: {
      backgroundColor: design.secondary,
    },
    choiceGhost: {
      backgroundColor: design.transparent,
    },
    choiceLink: {
      backgroundColor: design.transparent,
    },
    choiceLabel: {
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    labelDefault: {
      color: design.primaryForeground,
    },
    labelDestructive: {
      color: design.destructiveForeground,
    },
    labelOutline: {
      color: design.foreground,
    },
    labelSecondary: {
      color: design.secondaryForeground,
    },
    labelGhost: {
      color: design.foreground,
    },
    labelLink: {
      color: design.primaryInk,
    },
    sizeDefault: {
      height: design.controlHeight,
    },
    sizeSmall: {
      height: design.controlHeightSmall,
    },
    sizeLarge: {
      height: design.controlHeightLarge,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickContentWidth(
  size: AlertDialogContentSize,
  styles: Styles,
): ViewStyle {
  switch (size) {
    case 'md':
      return styles.contentDefault

    case 'sm':
      return styles.contentSmall
  }
}

function pickContentArrangement(
  layout: AlertDialogContentLayout,
  styles: Styles,
): ViewStyle | null {
  switch (layout) {
    case 'horizontal':
      return styles.contentHorizontal

    case 'stacked':
      return null
  }
}

function pickChoicePlate(
  variant: AlertDialogChoiceVariant,
  styles: Styles,
): ViewStyle {
  switch (variant) {
    case 'primary':
      return styles.choiceDefault

    case 'destructive':
      return styles.choiceDestructive

    case 'outline':
      return styles.choiceOutline

    case 'secondary':
      return styles.choiceSecondary

    case 'ghost':
      return styles.choiceGhost

    case 'link':
      return styles.choiceLink
  }
}

function pickChoiceLabel(
  variant: AlertDialogChoiceVariant,
  styles: Styles,
): TextStyle {
  switch (variant) {
    case 'primary':
      return styles.labelDefault

    case 'destructive':
      return styles.labelDestructive

    case 'outline':
      return styles.labelOutline

    case 'secondary':
      return styles.labelSecondary

    case 'ghost':
      return styles.labelGhost

    case 'link':
      return styles.labelLink
  }
}

function pickChoiceHeight(
  size: AlertDialogChoiceSize,
  styles: Styles,
): ViewStyle {
  switch (size) {
    case 'md':
      return styles.sizeDefault

    case 'sm':
      return styles.sizeSmall

    case 'lg':
      return styles.sizeLarge
  }
}

function useAlertDialogOpen(): AlertDialogOpen {
  const openFlags = useContext(SharedAlertDialogOpen)

  if (openFlags == null) {
    throw new Error('Alert dialog parts must sit inside AlertDialog')
  }

  return openFlags
}

// The dialog waits for a button, so the back press closes only a list in it.
function keepAsking() {
  return
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const SharedAlertDialogOpen = createContext<AlertDialogOpen | null>(null)

prepareStyles(createStyles)
