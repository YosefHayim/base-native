import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type ImageLoadEvent,
  type ImageSourcePropType,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { neverScrolls, scrollsUpAndDown } from '../device/web-touches'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import {
  type CropView,
  createWidestView,
  type ImageCrop,
  isSameCrop,
  keepOnPhoto,
  moveView,
  readCropOfView,
  readCropRatio,
  readFineTurn,
  readQuarterTurn,
  readViewOfCrop,
  readZoom,
  type ScreenMove,
  stretchPastEdge,
  turnView,
  zoomFromMiddle,
  zoomView,
} from './image-cropper-crop'
import { CropFrame } from './image-cropper-frame'
import { CropPhoto, useGlidingView } from './image-cropper-photo'
import {
  CropButton,
  pickTabIndex,
  TurnRuler,
  ZoomBar,
  ZoomSign,
} from './image-cropper-tools'
import { useWheel } from './image-cropper-wheel'
import { tellLoadedSize } from './loaded-picture-size'
import { hasSize } from './picture-rules'

export type ImageCropperShape = 'rectangle' | 'circle'

export interface ImageCropperWords {
  photo: string
  hint: string
  zoom: string
  turn: string
  quarterTurn: string
  reset: string
  moveLeft: string
  moveRight: string
  moveUp: string
  moveDown: string
}

interface ImageCropperProps {
  source?: ImageSourcePropType
  picture?: ReactNode
  photoRatio?: number
  value?: ImageCrop
  defaultValue?: ImageCrop
  onValueChange?: (crop: ImageCrop) => void
  ratio?: number
  shape?: ImageCropperShape
  maxZoom?: number
  tools?: boolean
  disabled?: boolean
  words?: SomeWords<ImageCropperWords>
  style?: StyleProp<ViewStyle>
}

interface CroppedImageProps {
  source?: ImageSourcePropType
  picture?: ReactNode
  photoRatio?: number
  value?: ImageCrop | undefined
  shape?: ImageCropperShape
  label?: string
  style?: StyleProp<ViewStyle>
}

interface PhotoDrag {
  view: CropView
  pageX: number
  pageY: number
  spread: number
  stageX: number
  stageY: number
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    imageCropper: ImageCropperWords
  }
}

const englishWords = {
  // Only heard, with a screen reader.
  photo: 'Photo in the frame',
  hint: 'Arrow keys move the photo, plus and minus bring it closer',
  zoom: 'Closer',
  turn: 'Straighten',
  quarterTurn: 'Turn a quarter',
  reset: 'Start over',
  moveLeft: 'Move left',
  moveRight: 'Move right',
  moveUp: 'Move up',
  moveDown: 'Move down',
}

// Closer is to the right in every language, as on a volume bar.
const LEFT_TO_RIGHT: ViewStyle = { direction: 'ltr' }

export function ImageCropper({
  source,
  picture,
  photoRatio,
  value,
  defaultValue,
  onValueChange,
  ratio = 1,
  shape = 'rectangle',
  maxZoom = 4,
  tools = true,
  disabled = false,
  words: passedWords,
  style,
}: ImageCropperProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const words = useWords('imageCropper', englishWords, passedWords)

  const { knownRatio, readLoadedRatio } = usePhotoRatio(source, photoRatio)
  const shapes = {
    photoRatio: knownRatio ?? 1,
    frameRatio: pickFrameRatio(shape, ratio),
    maxZoom: Math.max(maxZoom, 1),
  }

  const [knownCrop, changeCrop] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const changeToFittedCrop = useEffectEvent(changeCrop)
  const [heldView, setHeldView] = useState<CropView | null>(null)
  const [isToolHeld, setIsToolHeld] = useState(false)
  const recentMoves = useRecentMoves()

  const stageRef = useRef<ComponentRef<typeof View>>(null)
  const stageSize = useRef({ width: 0, height: 0 })
  const drag = useRef<PhotoDrag | null>(null)
  const isFocused = useRef(false)
  const toldCrop = useRef<ImageCrop | undefined>(undefined)

  const isLocked = disabled || knownRatio == null
  const restingView = readRestingView()
  const restingCrop = readCropOfView(restingView, shapes)
  const widestCrop = readCropOfView(createWidestView(shapes), shapes)
  const isHeld = heldView != null
  const shownView = useGlidingView({
    target: readTargetView(),
    shapes,
    isHeld: isHeld || isToolHeld,
  })

  const frameWidthShare = pickFrameWidthShare(shapes.frameRatio)
  const stageRatio =
    1 / (frameWidthShare / shapes.frameRatio + STAGE_MARGIN_SHARE * 2)
  const frameHeightShare = (frameWidthShare / shapes.frameRatio) * stageRatio

  function readRestingView() {
    if (knownCrop == null) {
      return createWidestView(shapes)
    }

    return readViewOfCrop(knownCrop, shapes)
  }

  function readTargetView() {
    if (heldView == null) {
      return restingView
    }

    return stretchPastEdge(heldView, shapes)
  }

  // The app always knows the crop that is shown: also the first one, and one
  // that had to change because the photo or the frame did.
  useEffect(
    function tellAboutFittedCrop() {
      if (knownRatio == null || isHeld) {
        return
      }

      if (knownCrop != null && isSameCrop(knownCrop, restingCrop)) {
        return
      }

      if (
        toldCrop.current != null &&
        isSameCrop(toldCrop.current, restingCrop)
      ) {
        return
      }

      toldCrop.current = restingCrop
      changeToFittedCrop(restingCrop)
    },
    [knownRatio, isHeld, knownCrop, restingCrop],
  )

  function changeView(nextView: CropView) {
    if (isLocked) {
      return
    }

    const nextCrop = readCropOfView(keepOnPhoto(nextView, shapes), shapes)

    recentMoves.note()

    if (isSameCrop(nextCrop, restingCrop)) {
      return
    }

    toldCrop.current = nextCrop
    changeCrop(nextCrop)
  }

  function movePhoto(acrossFrames: number, downFrames: number) {
    changeView(moveView(restingView, { acrossFrames, downFrames }, shapes))
  }

  function zoomTo(zoom: number) {
    changeView(zoomFromMiddle(restingView, zoom, shapes))
  }

  function zoomBy(factor: number) {
    zoomTo(readZoom(restingView, shapes) * factor)
  }

  function changeFineTurn(fineTurn: number) {
    const quarterTurn = readQuarterTurn(restingView.turn)

    changeView(turnView(restingView, quarterTurn + fineTurn, shapes))
  }

  function addQuarterTurn() {
    changeView(turnView(restingView, restingView.turn + 90, shapes))
  }

  function startOver() {
    changeView(createWidestView(shapes))
  }

  // How far a place on the stage is from the middle of the frame.
  function readFocus(stageX: number, stageY: number): ScreenMove {
    const { width, height } = stageSize.current

    if (width == 0 || height == 0) {
      return { acrossFrames: 0, downFrames: 0 }
    }

    return {
      acrossFrames: (stageX / width - 0.5) / frameWidthShare,
      downFrames: (stageY / height - 0.5) / frameHeightShare,
    }
  }

  // The wheel scrolls the page until the photo was pressed once. A pinch on a
  // trackpad always means the photo.
  useWheel(stageRef, function zoomWithWheel(turn) {
    if (isLocked || (turn.isPinch == false && isFocused.current == false)) {
      return false
    }

    const zoom = readZoom(restingView, shapes) * turn.growth
    const focus = readFocus(turn.stageX, turn.stageY)

    changeView(zoomView(restingView, { zoom, focus }, shapes))
    return true
  })

  function rememberStageSize(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    stageSize.current = { width, height }
  }

  function canTakeTouch() {
    return isLocked == false
  }

  function startDrag(event: GestureResponderEvent) {
    const { pageX, pageY, locationX, locationY } = event.nativeEvent

    beginDrag(event, {
      view: shownView,
      stageX: pageX - locationX,
      stageY: pageY - locationY,
    })

    // Tells Android that the list around the photo may not take the finger.
    return true
  }

  // A finger that lands or leaves starts a new measure from where the photo is.
  function beginDrag(
    event: GestureResponderEvent,
    start: Pick<PhotoDrag, 'view' | 'stageX' | 'stageY'>,
  ) {
    drag.current = { ...start, ...readFingers(event) }
    setHeldView(start.view)
  }

  function followDrag(event: GestureResponderEvent) {
    const start = drag.current

    if (start == null || heldView == null || isLocked) {
      return
    }

    const fingers = readFingers(event)
    const isPinch = fingers.spread > 0
    const wasPinch = start.spread > 0

    if (isPinch != wasPinch) {
      beginDrag(event, { ...start, view: heldView })
      return
    }

    const nextView = readDraggedView(start, fingers)

    setHeldView(nextView)
    changeView(nextView)
  }

  function readDraggedView(
    start: PhotoDrag,
    fingers: ReturnType<typeof readFingers>,
  ) {
    const { width, height } = stageSize.current

    if (width == 0 || height == 0) {
      return start.view
    }

    let closerView = start.view

    if (fingers.spread > 0) {
      const spreadGrowth = fingers.spread / start.spread
      const zoom = readZoom(start.view, shapes) * spreadGrowth
      const focus = readFocus(
        start.pageX - start.stageX,
        start.pageY - start.stageY,
      )

      closerView = zoomView(start.view, { zoom, focus }, shapes)
    }

    const move = {
      acrossFrames: (fingers.pageX - start.pageX) / width / frameWidthShare,
      downFrames: (fingers.pageY - start.pageY) / height / frameHeightShare,
    }

    return moveView(closerView, move, shapes)
  }

  function letGo() {
    drag.current = null
    setHeldView(null)
    recentMoves.note()
  }

  function rememberFocus() {
    isFocused.current = true
  }

  function forgetFocus() {
    isFocused.current = false
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key, metaKey, ctrlKey } = event.nativeEvent

    // Control and plus make the whole page larger.
    if (metaKey || ctrlKey || STAGE_KEYS.includes(key) == false) {
      return
    }

    event.preventDefault()
    answerKey(key)
  }

  function answerKey(key: string) {
    switch (key) {
      case 'ArrowLeft':
        return movePhoto(-KEY_MOVE, 0)

      case 'ArrowRight':
        return movePhoto(KEY_MOVE, 0)

      case 'ArrowUp':
        return movePhoto(0, -KEY_MOVE)

      case 'ArrowDown':
        return movePhoto(0, KEY_MOVE)

      case '+':
      case '=':
        return zoomBy(KEY_ZOOM)

      case '-':
        return zoomBy(1 / KEY_ZOOM)
    }
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'moveLeft':
        return movePhoto(-ACTION_MOVE, 0)

      case 'moveRight':
        return movePhoto(ACTION_MOVE, 0)

      case 'moveUp':
        return movePhoto(0, -ACTION_MOVE)

      case 'moveDown':
        return movePhoto(0, ACTION_MOVE)
    }
  }

  return (
    <View style={[looks.outside, disabled && looks.disabled, style]}>
      <View
        accessibilityActions={[
          { name: 'moveLeft', label: words.moveLeft },
          { name: 'moveRight', label: words.moveRight },
          { name: 'moveUp', label: words.moveUp },
          { name: 'moveDown', label: words.moveDown },
        ]}
        accessibilityHint={words.hint}
        accessibilityLabel={words.photo}
        accessibilityState={{ disabled: isLocked }}
        accessible
        onAccessibilityAction={handleAccessibilityAction}
        onBlur={forgetFocus}
        onFocus={rememberFocus}
        onKeyDown={handleKeyDown}
        onLayout={rememberStageSize}
        onResponderGrant={startDrag}
        onResponderMove={followDrag}
        onResponderRelease={letGo}
        onResponderTerminate={letGo}
        onResponderTerminationRequest={keepTouch}
        onStartShouldSetResponder={canTakeTouch}
        ref={stageRef}
        role={pickStageRole()}
        style={[
          looks.stage,
          { aspectRatio: stageRatio },
          isLocked && looks.lockedStage,
        ]}
        tabIndex={pickTabIndex(disabled)}
      >
        <View
          pointerEvents="none"
          style={[looks.whole, knownRatio == null && looks.waiting]}
        >
          <CropPhoto
            frameShare={frameWidthShare}
            onLoad={readLoadedRatio}
            picture={picture}
            shapes={shapes}
            source={source}
            stageRatio={stageRatio}
            view={shownView}
          />
        </View>

        <CropFrame
          frameHeightShare={frameHeightShare}
          frameWidthShare={frameWidthShare}
          isMoving={isHeld || isToolHeld || recentMoves.areRecent}
          isCircle={shape == 'circle'}
          stageRatio={stageRatio}
        />
      </View>

      {tools && (
        <View style={looks.tools}>
          <View style={looks.toolRow}>
            <CropButton
              disabled={isLocked}
              label={words.quarterTurn}
              onPress={addQuarterTurn}
            >
              <QuarterTurnSign ink={design.foreground} />
            </CropButton>
            <TurnRuler
              amount={readFineTurn(restingView.turn)}
              disabled={isLocked}
              label={words.turn}
              onAmountChange={changeFineTurn}
              onHeldChange={setIsToolHeld}
            />
            <CropButton
              disabled={isLocked || isSameCrop(restingCrop, widestCrop)}
              label={words.reset}
              onPress={startOver}
            >
              <Icon color="foreground" height={18} name="undo" width={18} />
            </CropButton>
          </View>

          <View
            dir="ltr"
            style={[looks.toolRow, Platform.OS != 'web' && LEFT_TO_RIGHT]}
          >
            <ZoomSign name="minus" />
            <ZoomBar
              amount={readZoom(restingView, shapes)}
              disabled={isLocked}
              label={words.zoom}
              maxZoom={shapes.maxZoom}
              onAmountChange={zoomTo}
              onHeldChange={setIsToolHeld}
            />
            <ZoomSign name="plus" />
          </View>
        </View>
      )}
    </View>
  )
}

// The whole photo, shown through the crop. For a preview before anything is cut.
export function CroppedImage({
  source,
  picture,
  photoRatio,
  value = WHOLE_PHOTO,
  shape = 'rectangle',
  label,
  style,
}: CroppedImageProps) {
  const looks = useLooks(describeLooks)
  const { knownRatio, readLoadedRatio } = usePhotoRatio(source, photoRatio)
  const usedRatio = knownRatio ?? 1
  const frameRatio = readCropRatio(value, usedRatio)
  const shapes = {
    photoRatio: usedRatio,
    frameRatio,
    maxZoom: Number.POSITIVE_INFINITY,
  }

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="image"
      accessible={label != null}
      style={[
        looks.cropped,
        { aspectRatio: frameRatio },
        shape == 'circle' && looks.round,
        knownRatio == null && looks.waiting,
        style,
      ]}
    >
      <CropPhoto
        frameShare={1}
        onLoad={readLoadedRatio}
        picture={picture}
        shapes={shapes}
        source={source}
        stageRatio={frameRatio}
        view={readViewOfCrop(value, shapes)}
      />
    </View>
  )
}

function QuarterTurnSign({ ink }: { ink: string }) {
  return (
    <Svg fill="none" height={20} viewBox="0 0 24 24" width={20}>
      <Rect
        height={10.5}
        rx={2}
        stroke={ink}
        strokeWidth={1.6}
        width={12}
        x={3.5}
        y={10}
      />
      <Path
        d="M9 5.5h6.5a4.5 4.5 0 0 1 4.5 4.5v4M11.4 3L8.8 5.5l2.6 2.5"
        stroke={ink}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
    </Svg>
  )
}

// The address often brings the size of the photo. If not, the loaded photo does.
function usePhotoRatio(
  source: ImageSourcePropType | undefined,
  photoRatio: number | undefined,
) {
  const [loadedRatio, setLoadedRatio] = useState<number | undefined>()

  function readLoadedRatio(event: ImageLoadEvent) {
    tellLoadedSize({
      event,
      source,
      onSize: function rememberRatio(size) {
        if (hasSize(size)) {
          setLoadedRatio(size.width / size.height)
        }
      },
    })
  }

  function readKnownRatio() {
    if (photoRatio != null) {
      return photoRatio
    }

    return readSourceRatio(source) ?? loadedRatio
  }

  return { knownRatio: readKnownRatio(), readLoadedRatio }
}

function readSourceRatio(source: ImageSourcePropType | undefined) {
  if (typeof source != 'object' || 'width' in source == false) {
    return undefined
  }

  const { width, height } = source

  if (width == null || height == null || width <= 0 || height <= 0) {
    return undefined
  }

  return width / height
}

// Keys and the wheel have no end of their own, so the lines leave after a rest.
function useRecentMoves() {
  const [areRecent, setAreRecent] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(function stopTimerWhenGone() {
    return function stopTimer() {
      clearTimeout(timer.current)
    }
  }, [])

  function forget() {
    setAreRecent(false)
  }

  function note() {
    setAreRecent(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(forget, REST_MILLISECONDS)
  }

  return { areRecent, note }
}

const WHOLE_PHOTO: ImageCrop = { x: 0, y: 0, width: 1, height: 1, turn: 0 }
const STAGE_KEYS = [
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  '+',
  '=',
  '-',
]
const KEY_MOVE = 0.03
const KEY_ZOOM = 1.1
const ACTION_MOVE = 0.1
const STAGE_MARGIN_SHARE = 0.09
const REST_MILLISECONDS = 700

// A tall frame gets narrower, so it is never higher than the stage is wide.
function pickFrameWidthShare(frameRatio: number) {
  const widestShare = 1 - STAGE_MARGIN_SHARE * 2

  return Math.min(widestShare, frameRatio)
}

function pickFrameRatio(shape: ImageCropperShape, ratio: number) {
  if (shape == 'circle' || ratio <= 0) {
    return 1
  }

  return ratio
}

// The arrow keys belong to the photo, and a browser hands them over only to an
// application.
function pickStageRole() {
  if (Platform.OS == 'web') {
    return 'application'
  }

  return 'img'
}

function readFingers(event: GestureResponderEvent) {
  const { pageX, pageY, touches } = event.nativeEvent
  const [first, second] = touches ?? []

  if (first == null || second == null) {
    return { pageX, pageY, spread: 0 }
  }

  return {
    pageX: (first.pageX + second.pageX) / 2,
    pageY: (first.pageY + second.pageY) / 2,
    spread: Math.hypot(first.pageX - second.pageX, first.pageY - second.pageY),
  }
}

function keepTouch() {
  return false
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      width: '100%',
      gap: design.dialogGap,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    stage: {
      width: '100%',
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.viewerBackground,
      cursor: 'pointer',
      ...neverScrolls,
      userSelect: 'none',
    },
    // A photo that can't move lets the finger scroll the page.
    lockedStage: {
      cursor: 'auto',
      ...scrollsUpAndDown,
    },
    whole: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
    },
    waiting: {
      opacity: 0,
    },
    cropped: {
      overflow: 'hidden',
    },
    round: {
      borderRadius: 9999,
    },
    tools: {
      gap: 8,
    },
    toolRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
  })

  return looks
}

prepareLooks(describeLooks)
