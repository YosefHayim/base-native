import { type ReactNode, useState } from 'react'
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
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { ToastFloor } from '../feedback/toast-window'
import { useWindowBackButton } from '../hooks/use-back-button'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { CloseIcon } from '../icons/single/close-glyph'
import { useModalRoom } from './modal-room'
import { SheetHandle, SheetHandleBar } from './sheet-handle'
import { useSheetMovement } from './sheet-movement'
import {
  CLOSED_SHARE,
  pickBodyInset,
  pickLowestHeight,
  pickScreenEdge,
  pickShownInset,
  pickTallestHeight,
  type SheetSide,
} from './sheet-rules'
import { SharedSheetPanelContext, useSheet } from './sheet-shared'
import { englishSheetWords, type SheetWords } from './sheet-words'
import { WindowBackdrop } from './window-backdrop'
import { WindowTop } from './window-top'

type SheetSize = 'md' | 'sm'

interface SheetContentProps {
  children: ReactNode
  side?: SheetSide
  size?: SheetSize
  stops?: readonly number[]
  stop?: number
  defaultStop?: number
  onStopChange?: (nextStop: number) => void
  words?: SomeWords<SheetWords>
  showCloseButton?: boolean
  label?: string
  topInset?: number
  bottomInset?: number
  style?: StyleProp<ViewStyle>
}

interface SheetCloseProps {
  children?: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface SheetOverlayProps {
  style?: StyleProp<ViewStyle>
}

interface WebDragLook extends ViewStyle {
  touchAction: 'none'
  userSelect: 'none'
}

export function SheetContent({
  children,
  side = 'bottom',
  size = 'md',
  stops,
  stop,
  defaultStop,
  onStopChange,
  words: passedWords,
  showCloseButton = true,
  label,
  topInset = 0,
  bottomInset = 0,
  style,
}: SheetContentProps) {
  const words = useWords('sheet', englishSheetWords, passedWords)
  const design = useDesign()
  const styles = useStyles(createStyles)
  const { isOpen, changeOpen, panelStyle } = useSheet()
  const isRightToLeft = useRightToLeft()
  const [titleWords, setTitleWords] = useState<string | null>(null)
  const [hasBody, setHasBody] = useState(false)
  const [hasFooter, setHasFooter] = useState(false)
  const [footerHeight, setFooterHeight] = useState(0)

  const isAtBottom = side == 'bottom'
  const edge = pickScreenEdge(side, isRightToLeft)
  const room = useModalRoom()
  let usedStops: readonly number[] | undefined
  let roomTop = 0

  // Only a sheet from the bottom keeps its heights below the status bar. The
  // others start at the top of the screen and move their content down.
  if (isAtBottom) {
    usedStops = stops
    roomTop = room.top
  }

  const movement = useSheetMovement({
    isOpen,
    changeOpen,
    edge,
    stops: usedStops,
    stop,
    defaultStop,
    onStopChange,
    roomTop,
  })

  const { share, coveredShare, cardLength, dragHandlers } = movement
  const { isKeyboardUp, isWaitingForSize } = movement

  function closeSheet() {
    changeOpen(false)
  }

  const goBack = useWindowBackButton(movement.isMounted, closeSheet)

  if (movement.isMounted == false) {
    return null
  }

  const backdropOpacity = share.interpolate({
    inputRange: [CLOSED_SHARE, Math.max(movement.highestStop, SMALLEST_SHARE)],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })

  const lift = movement.liftedShare.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  })

  function readPlaceLook() {
    if (usedStops != null) {
      const lowestHeight = pickLowestHeight(movement.lowestStop, coveredShare)

      // Below its lowest stop the sheet slides away instead of shrinking.
      return {
        top: share.interpolate({
          inputRange: [CLOSED_SHARE, 1],
          outputRange: ['100%', '0%'],
        }),
        bottom: lift,
        minHeight: writePercent(lowestHeight),
      }
    }

    const slideLook = readSlideLook()

    switch (side) {
      case 'top':
        return [
          slideLook,
          { maxHeight: writePercent(pickTallestHeight(coveredShare)) },
        ]

      case 'bottom':
        return [
          slideLook,
          {
            bottom: lift,
            maxHeight: writePercent(pickTallestHeight(coveredShare)),
          },
        ]

      case 'left':
      case 'right':
        return [slideLook, { bottom: lift }]
    }
  }

  // Its size is only known once it is drawn, so the first drawing is unseen.
  function readSlideLook() {
    if (isWaitingForSize) {
      return styles.unseen
    }

    let hiddenAt = cardLength

    if (edge == 'top' || edge == 'left') {
      hiddenAt = -cardLength
    }

    const slide = share.interpolate({
      inputRange: [CLOSED_SHARE, movement.highestStop],
      outputRange: [hiddenAt, 0],
      extrapolate: 'clamp',
    })

    if (edge == 'left' || edge == 'right') {
      return { transform: [{ translateX: slide }] }
    }

    return { transform: [{ translateY: slide }] }
  }

  function readRoomLook() {
    let paddingTop = design.dialogPadding + Math.max(topInset, room.top)
    let paddingBottom = design.dialogPadding + shownInset

    if (isAtBottom) {
      paddingTop = HANDLE_ROOM
    }

    if (side == 'top') {
      paddingBottom = design.dialogPadding
    }

    // The content then scrolls all the way to the edge of the screen.
    if (hasBody && hasFooter == false) {
      paddingBottom = 0
    }

    return { paddingTop, paddingBottom }
  }

  const wantedInset = Math.max(bottomInset, room.bottom)
  const shownInset = pickShownInset(wantedInset, isKeyboardUp)
  const roomLook = readRoomLook()

  const panel = {
    dragHandlers,
    hasCloseButton: showCloseButton,
    hasBody,
    isKeyboardUp,
    bodyInset: pickBodyInset({ shownInset, hasFooter }),
    nameSheet: setTitleWords,
    tellHasBody: setHasBody,
    tellHasFooter: setHasFooter,
    tellFooterHeight: setFooterHeight,
  }

  let toastFloor = shownInset
  // What already lies under the room that the sheet keeps free for a toast.
  let underToastRoom = roomLook.paddingBottom

  if (hasFooter) {
    toastFloor = footerHeight + roomLook.paddingBottom
    underToastRoom = toastFloor + design.dialogGap
  }

  return (
    <Modal
      accessibilityLabel={label ?? titleWords ?? undefined}
      animationType="none"
      navigationBarTranslucent={room.coversBars}
      statusBarTranslucent={room.coversBars}
      transparent
      visible
      onRequestClose={goBack}
    >
      <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
        <SheetOverlay />
      </Animated.View>

      <View
        pointerEvents="box-none"
        style={[styles.screen, { marginTop: roomTop }]}
        onLayout={movement.measureScreen}
      >
        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.card,
            pickSideLook(side, styles),
            size == 'sm' && isAlongSide(side) && styles.narrowSide,
            roomLook,
            readPlaceLook(),
            panelStyle,
            style,
          ]}
          onAccessibilityEscape={closeSheet}
          onLayout={movement.measureCard}
        >
          {isAtBottom && (
            <View {...dragHandlers} style={[styles.handleRow, WEB_DRAG_LOOK]}>
              {usedStops == null && <SheetHandleBar />}
              {usedStops != null && (
                <SheetHandle
                  label={words.sheetHeight}
                  shownStop={movement.shownStop}
                  stops={usedStops}
                  onStopChange={movement.changeStop}
                />
              )}
            </View>
          )}

          <SharedSheetPanelContext value={panel}>
            <WindowTop coversBars={room.coversBars}>
              <ToastFloor
                bottomPadding={underToastRoom}
                hasFooter={hasFooter}
                height={toastFloor}
                isOpen={isOpen}
                isUnderStatusBar={isAtBottom == false}
              >
                {children}
              </ToastFloor>
            </WindowTop>
          </SharedSheetPanelContext>

          {showCloseButton && (
            <SheetClose
              label={words.close}
              style={[styles.closeCorner, { top: roomLook.paddingTop }]}
            />
          )}
        </Animated.View>
      </View>
    </Modal>
  )
}

export function SheetClose({ children, label, style }: SheetCloseProps) {
  const words = useWords('sheet', englishSheetWords, { close: label })
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { changeOpen } = useSheet()

  function closeSheet() {
    changeOpen(false)
  }

  if (children != null) {
    return (
      <Pressable
        accessibilityRole="button"
        style={[styles.closeWords, style]}
        onPress={closeSheet}
      >
        {children}
      </Pressable>
    )
  }

  function pickCrossLook({ pressed }: PressableStateCallbackType) {
    return [styles.cross, pressed && styles.crossPressed, style]
  }

  return (
    <Pressable
      accessibilityLabel={words.close}
      accessibilityRole="button"
      hitSlop={(TOUCH_SIDE - design.controlHeightSmall) / 2}
      style={pickCrossLook}
      onPress={closeSheet}
    >
      <CloseIcon color={design.secondaryForeground} width={16} />
    </Pressable>
  )
}

export function SheetOverlay({ style }: SheetOverlayProps) {
  const styles = useStyles(createStyles)
  const { changeOpen } = useSheet()

  function closeSheet() {
    changeOpen(false)
  }

  return <WindowBackdrop style={[styles.overlay, style]} onPress={closeSheet} />
}

function isAlongSide(side: SheetSide): boolean {
  return side == 'left' || side == 'right'
}

function writePercent(share: number): `${number}%` {
  return `${share * 100}%`
}

const TOUCH_SIDE = 44
const HANDLE_ROOM = 32
// The dim area needs a way to fade before the size of the sheet is known.
const SMALLEST_SHARE = 0.01

// Without these a browser scrolls the page behind, or selects the title, while
// the sheet is dragged. React Native has no types for them on a view.
export const WEB_DRAG_LOOK: WebDragLook = {
  touchAction: 'none',
  userSelect: 'none',
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      overflow: 'hidden',
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
    },
    overlay: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.scrim,
    },
    card: {
      position: 'absolute',
      gap: design.dialogGap,
      overflow: 'hidden',
      paddingHorizontal: design.dialogPadding,
      borderColor: design.border,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: design.sheetShadow,
    },
    unseen: {
      opacity: 0,
    },
    topCard: {
      top: 0,
      start: 0,
      end: 0,
      maxWidth: 560,
      marginHorizontal: 'auto',
      borderBottomWidth: 1,
      borderStartWidth: 1,
      borderEndWidth: 1,
      borderBottomStartRadius: design.radiusExtraLarge,
      borderBottomEndRadius: design.radiusExtraLarge,
    },
    bottomCard: {
      start: 0,
      end: 0,
      bottom: 0,
      maxWidth: 560,
      marginHorizontal: 'auto',
      borderTopWidth: 1,
      borderStartWidth: 1,
      borderEndWidth: 1,
      borderTopStartRadius: design.radiusExtraLarge,
      borderTopEndRadius: design.radiusExtraLarge,
    },
    leftCard: {
      top: 0,
      bottom: 0,
      start: 0,
      width: '75%',
      maxWidth: 384,
      borderEndWidth: 1,
    },
    rightCard: {
      top: 0,
      bottom: 0,
      end: 0,
      width: '75%',
      maxWidth: 384,
      borderStartWidth: 1,
    },
    narrowSide: {
      width: '60%',
      maxWidth: 280,
    },
    handleRow: {
      position: 'absolute',
      top: 2,
      start: 0,
      end: 0,
      height: design.controlHeightExtraSmall,
      alignItems: 'center',
      justifyContent: 'center',
    },
    closeWords: {
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: design.controlHeight,
    },
    cross: {
      alignItems: 'center',
      justifyContent: 'center',
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    crossPressed: {
      backgroundColor: design.secondaryPressed,
    },
    closeCorner: {
      position: 'absolute',
      end: design.dialogPadding,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickSideLook(side: SheetSide, styles: Styles) {
  switch (side) {
    case 'top':
      return styles.topCard

    case 'right':
      return styles.rightCard

    case 'bottom':
      return styles.bottomCard

    case 'left':
      return styles.leftCard
  }
}

prepareStyles(createStyles)
