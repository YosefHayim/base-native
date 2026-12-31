import {
  type ComponentType,
  type ReactElement,
  type ReactNode,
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
import { TOUCH_SIDE } from '../../design/design/design'
import { useDesign } from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { ToastFloor } from '../../feedback/toast/window'
import { useWindowBackButton } from '../../hooks/use-back-button'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useWords } from '../../hooks/use-words'
import { useModalRoom } from '../use-modal-room'
import { WindowBackdrop } from '../window-backdrop'
import { WindowTop } from '../window-top'
import { SheetHandle, SheetHandleBar } from './handle'
import { useSheetMovement } from './movement'
import {
  CLOSED_SHARE,
  pickBodyInset,
  pickLowestHeight,
  pickScreenEdge,
  pickShownInset,
  pickTallestHeight,
  type SheetSide,
} from './rules'
import { SharedSheetPanelContext, useSheet } from './shared'
import { englishSheetWords, type SheetWords } from './words'

type SheetSize = 'md' | 'sm'

export interface SheetContentProps {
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

export interface SheetCloseProps {
  children?: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

export interface SheetOverlayProps {
  style?: StyleProp<ViewStyle>
}

interface SheetWindowProps extends SheetContentProps {
  overlay: ReactElement
  CloseButton: ComponentType<SheetCloseProps>
  cardStyle: StyleProp<ViewStyle>
  sideStyles: Record<SheetSide, StyleProp<ViewStyle>>
  narrowSideStyle: StyleProp<ViewStyle>
  handleRowStyle: StyleProp<ViewStyle>
  handleRoom: number
  closeCornerStyle: StyleProp<ViewStyle>
}

interface SheetCloserProps {
  children?: ReactNode
  label?: string
  crossIcon: ReactElement
  wordsStyle: StyleProp<ViewStyle>
  crossStyle: StyleProp<ViewStyle>
  crossPressedStyle: StyleProp<ViewStyle>
  // The look the app gives, which wins over the others.
  ownStyle: StyleProp<ViewStyle>
}

interface WebDragLook extends ViewStyle {
  touchAction: 'none'
  userSelect: 'none'
}

export function SheetWindow({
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
  overlay,
  CloseButton,
  cardStyle,
  sideStyles,
  narrowSideStyle,
  handleRowStyle,
  handleRoom,
  closeCornerStyle,
}: SheetWindowProps) {
  const words = useWords('sheet', englishSheetWords, passedWords)
  const design = useDesign()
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
      paddingTop = handleRoom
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
        {overlay}
      </Animated.View>

      <View
        pointerEvents="box-none"
        style={[styles.screen, { marginTop: roomTop }]}
        onLayout={movement.measureScreen}
      >
        <Animated.View
          accessibilityViewIsModal
          style={[
            cardStyle,
            sideStyles[side],
            size == 'sm' && isAlongSide(side) && narrowSideStyle,
            roomLook,
            readPlaceLook(),
            panelStyle,
            style,
          ]}
          onAccessibilityEscape={closeSheet}
          onLayout={movement.measureCard}
        >
          {isAtBottom && (
            <View {...dragHandlers} style={[handleRowStyle, WEB_DRAG_LOOK]}>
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
            <CloseButton
              label={words.close}
              style={[closeCornerStyle, { top: roomLook.paddingTop }]}
            />
          )}
        </Animated.View>
      </View>
    </Modal>
  )
}

export function SheetCloser({
  children,
  label,
  crossIcon,
  wordsStyle,
  crossStyle,
  crossPressedStyle,
  ownStyle,
}: SheetCloserProps) {
  const words = useWords('sheet', englishSheetWords, { close: label })
  const design = useDesign()
  const { changeOpen } = useSheet()

  function closeSheet() {
    changeOpen(false)
  }

  if (children != null) {
    return (
      <Pressable
        accessibilityRole="button"
        style={[wordsStyle, ownStyle]}
        onPress={closeSheet}
      >
        {children}
      </Pressable>
    )
  }

  function pickCrossLook({ pressed }: PressableStateCallbackType) {
    return [crossStyle, pressed && crossPressedStyle, ownStyle]
  }

  return (
    <Pressable
      accessibilityLabel={words.close}
      accessibilityRole="button"
      hitSlop={(TOUCH_SIDE - design.controlHeightSmall) / 2}
      style={pickCrossLook}
      onPress={closeSheet}
    >
      {crossIcon}
    </Pressable>
  )
}

// A press on the dim area closes the sheet.
export function SheetDimArea({ style }: SheetOverlayProps) {
  const { changeOpen } = useSheet()

  function closeSheet() {
    changeOpen(false)
  }

  return <WindowBackdrop style={style} onPress={closeSheet} />
}

function isAlongSide(side: SheetSide): boolean {
  return side == 'left' || side == 'right'
}

function writePercent(share: number): `${number}%` {
  return `${share * 100}%`
}

// The dim area needs a way to fade before the size of the sheet is known.
const SMALLEST_SHARE = 0.01

// Without these a browser scrolls the page behind, or selects the title, while
// the sheet is dragged. React Native has no types for them on a view.
export const WEB_DRAG_LOOK: WebDragLook = {
  touchAction: 'none',
  userSelect: 'none',
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    overflow: 'hidden',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  unseen: {
    opacity: 0,
  },
})
