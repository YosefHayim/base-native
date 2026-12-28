import {
  Children,
  createContext,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  PanResponder,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { GripMark } from './marks'
import {
  type ResizableOrientation,
  readKeyPercent,
  readPressPercent,
  type SplitReach,
  STEP_PERCENT,
} from './resizable-steps'
import { isKeyboardFocus } from './undo-focus'
import { useRightToLeft } from './use-right-to-left'
import { useWords } from './use-words'

interface ResizableWords {
  panelSize: string
  smaller: string
  larger: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    resizable: ResizableWords
  }
}

// Only heard, with a screen reader.
const englishWords = {
  panelSize: 'Panel size',
  smaller: 'Smaller panel',
  larger: 'Larger panel',
}

interface GroupMeasure {
  width: number
  height: number
}

interface PanelAsk {
  defaultSize: number | null
  minSize: number
}

interface PanelSize {
  percent: number
  minSize: number
}

interface GroupLayout {
  panelKeys: readonly string[]
  panelSizes: readonly PanelSize[]
}

interface PagePoint {
  across: number
  down: number
}

interface DragGrant extends PagePoint {
  panelSizes: readonly PanelSize[]
  hasMoved: boolean
}

interface SplitPair {
  leadingPercent: number
  trailingPercent: number
}

interface SplitDrag {
  panelSizes: readonly PanelSize[]
  leadingIndex: number
  trailingIndex: number
  deltaPercent: number
}

interface PanelPlacement {
  kind: 'panel'
  panelIndex: number
  childKey: string
  ask: PanelAsk
  child: ReactElement<ResizablePanelProps>
}

interface HandlePlacement {
  kind: 'handle'
  leadingIndex: number
  trailingIndex: number
  childKey: string
  child: ReactElement
}

interface OtherPlacement {
  kind: 'other'
  child: ReactNode
}

type ChildPlacement = PanelPlacement | HandlePlacement | OtherPlacement

interface PlacementWalk {
  placements: readonly ChildPlacement[]
  panelCount: number
}

interface PanelPlace {
  panelIndex: number
}

interface HandlePlace {
  leadingIndex: number
  trailingIndex: number
}

interface ResizableShare {
  orientation: ResizableOrientation
  panelSizes: readonly PanelSize[]
  freeLength: number
  replacePanelSizes: (nextSizes: readonly PanelSize[]) => void
}

interface HandleSession {
  orientation: ResizableOrientation
  isRightToLeft: boolean
  freeLength: number
  panelSizes: readonly PanelSize[]
  leadingIndex: number
  trailingIndex: number
  replacePanelSizes: (nextSizes: readonly PanelSize[]) => void
  stepByPress: () => void
}

interface SplitClamp {
  leadingPercent: number
  trailingPercent: number
  leadingMin: number
  trailingMin: number
  pairSum: number
}

interface ResizableGripProps {
  orientation: ResizableOrientation
}

interface ResizableHandleGripProps {
  orientation: ResizableOrientation
  withHandle: boolean
}

interface ResizablePanelGroupProps {
  children: ReactNode
  orientation?: ResizableOrientation
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ResizablePanelProps {
  children: ReactNode
  defaultSize?: number
  minSize?: number
  style?: StyleProp<ViewStyle>
}

interface ResizableHandleProps {
  withHandle?: boolean
  // What a screen reader calls it: "Width of the notes".
  label?: string
  style?: StyleProp<ViewStyle>
}

function showPlacement(placement: ChildPlacement): ReactNode {
  switch (placement.kind) {
    case 'panel':
      return (
        <SharedPanelPlace.Provider
          key={placement.childKey}
          value={{ panelIndex: placement.panelIndex }}
        >
          {placement.child}
        </SharedPanelPlace.Provider>
      )

    case 'handle':
      return (
        <SharedHandlePlace.Provider
          key={placement.childKey}
          value={{
            leadingIndex: placement.leadingIndex,
            trailingIndex: placement.trailingIndex,
          }}
        >
          {placement.child}
        </SharedHandlePlace.Provider>
      )

    case 'other':
      return placement.child
  }
}

function ResizableGrip({ orientation }: ResizableGripProps) {
  const looks = useLooks(describeLooks)
  const gripLook = pickGripLook(orientation, looks)

  return (
    <View pointerEvents="none" style={looks.gripAnchor}>
      <View style={gripLook}>
        <GripMark />
      </View>
    </View>
  )
}

function ResizableHandleGrip({
  orientation,
  withHandle,
}: ResizableHandleGripProps) {
  const isGripHidden = withHandle == false

  if (isGripHidden) {
    return null
  }

  return <ResizableGrip orientation={orientation} />
}

export function ResizablePanelGroup({
  children,
  orientation = 'horizontal',
  style,
  entrance,
}: ResizablePanelGroupProps) {
  const looks = useLooks(describeLooks)
  const placements = listChildPlacements(children)
  const handleCount = countHandles(placements)

  function createStartingLayout(): GroupLayout {
    const asks = listPanelAsks(placements)

    return {
      panelKeys: listPanelKeys(placements),
      panelSizes: createPanelSizes(asks),
    }
  }

  const [heldLayout, setHeldLayout] = useState(createStartingLayout)
  const [groupMeasure, setGroupMeasure] = useState(EMPTY_MEASURE)

  const panelKeys = listPanelKeys(placements)
  const heldKeys = heldLayout.panelKeys.join()
  let panelSizes = heldLayout.panelSizes

  // A panel appeared or left, so the row is shared again before it is drawn.
  if (panelKeys.join() != heldKeys) {
    panelSizes = reshareSizes(heldLayout, placements)
    setHeldLayout({ panelKeys, panelSizes })
  }

  function replacePanelSizes(nextSizes: readonly PanelSize[]) {
    setHeldLayout({ panelKeys, panelSizes: nextSizes })
  }

  function rememberGroupLayout(event: LayoutChangeEvent) {
    const nextMeasure = {
      width: event.nativeEvent.layout.width,
      height: event.nativeEvent.layout.height,
    }

    function keepMeasure(current: GroupMeasure): GroupMeasure {
      const isSameWidth = current.width == nextMeasure.width

      if (isSameWidth == false) {
        return nextMeasure
      }

      const isSameHeight = current.height == nextMeasure.height

      if (isSameHeight) {
        return current
      }

      return nextMeasure
    }

    setGroupMeasure(keepMeasure)
  }

  const freeLength = readFreeLength(groupMeasure, orientation, handleCount)
  const groupLook = pickGroupLook(orientation, looks)

  const shared: ResizableShare = {
    orientation,
    panelSizes,
    freeLength,
    replacePanelSizes,
  }

  return (
    <Entrance preset={entrance} style={[looks.group, style]}>
      <SharedResizable.Provider value={shared}>
        <View onLayout={rememberGroupLayout} style={[looks.fill, groupLook]}>
          {placements.map(showPlacement)}
        </View>
      </SharedResizable.Provider>
    </Entrance>
  )
}

export function ResizablePanel({ children, style }: ResizablePanelProps) {
  const looks = useLooks(describeLooks)
  const shared = useResizableShare()
  const place = usePanelPlace()
  const panelSize = readIndexedPanelSize(shared.panelSizes, place.panelIndex)
  const sizeLook = placePanelSize(panelSize.percent)

  return <View style={[looks.panel, sizeLook, style]}>{children}</View>
}

export function ResizableHandle({
  withHandle = false,
  label,
  style,
}: ResizableHandleProps) {
  const words = useWords('resizable', englishWords, { panelSize: label })
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const shared = useResizableShare()
  const place = useHandlePlace()
  const isRightToLeft = useRightToLeft()
  const grantRef = useRef<DragGrant | null>(null)
  const sessionRef = useRef<HandleSession | null>(null)
  const percentBeforeEnter = useRef<number | null>(null)
  const [isFocused, setIsFocused] = useState(false)
  const [pan, setPan] = useState<ReturnType<typeof PanResponder.create> | null>(
    null,
  )
  const reach = readSplitReach(shared.panelSizes, place)

  function moveSplitTo(percent: number) {
    const nextSizes = slideSplit({
      panelSizes: shared.panelSizes,
      leadingIndex: place.leadingIndex,
      trailingIndex: place.trailingIndex,
      deltaPercent: percent - reach.percent,
    })

    shared.replacePanelSizes(nextSizes)
  }

  function stepByPress() {
    moveSplitTo(readPressPercent(reach))
  }

  // Enter makes the panel as small as it gets, and a second Enter brings it back.
  function foldOrBringBack() {
    if (Math.round(reach.percent) > Math.round(reach.smallest)) {
      percentBeforeEnter.current = reach.percent
      moveSplitTo(reach.smallest)
      return
    }

    if (percentBeforeEnter.current != null) {
      moveSplitTo(percentBeforeEnter.current)
    }
  }

  function moveByKey(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (key == 'Enter') {
      foldOrBringBack()
      return
    }

    const keyPercent = readKeyPercent({
      key,
      reach,
      orientation: shared.orientation,
      isRightToLeft,
    })

    if (keyPercent == null) {
      return
    }

    // The arrow keys would also scroll the page.
    event.preventDefault()
    moveSplitTo(keyPercent)
  }

  function moveByScreenReader(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName == 'increment') {
      moveSplitTo(reach.percent + STEP_PERCENT)
    }

    if (event.nativeEvent.actionName == 'decrement') {
      moveSplitTo(reach.percent - STEP_PERCENT)
    }
  }

  useLayoutEffect(function connectSplitPan() {
    function claimSplitDrag() {
      return true
    }

    function rememberSplitGrant(event: GestureResponderEvent) {
      // On the web a mouse drag also highlights text unless the press is taken.
      event.preventDefault()

      const handleSession = sessionRef.current

      const isMissingSession = handleSession == null

      if (isMissingSession) {
        return
      }

      const point = readPagePoint(event)

      // Later moves start from this split, so they do not stack.
      grantRef.current = {
        across: point.across,
        down: point.down,
        panelSizes: handleSession.panelSizes,
        hasMoved: false,
      }
    }

    function dragSplit(event: GestureResponderEvent) {
      const grant = grantRef.current
      const handleSession = sessionRef.current

      const isMissingGrant = grant == null

      if (isMissingGrant) {
        return
      }

      const isMissingSession = handleSession == null

      if (isMissingSession) {
        return
      }

      const point = readPagePoint(event)
      const movedBy = Math.hypot(
        point.across - grant.across,
        point.down - grant.down,
      )

      if (movedBy >= SMALLEST_MOVE) {
        grant.hasMoved = true
      }

      const pixelDelta = readPixelDelta(point, grant, handleSession)
      const deltaPercent = readDeltaPercent(
        pixelDelta,
        handleSession.freeLength,
      )

      const nextSizes = slideSplit({
        panelSizes: grant.panelSizes,
        leadingIndex: handleSession.leadingIndex,
        trailingIndex: handleSession.trailingIndex,
        deltaPercent,
      })

      handleSession.replacePanelSizes(nextSizes)
    }

    // For a hand that cannot drag, a press moves the split as well.
    function endSplitTouch() {
      if (grantRef.current?.hasMoved == false) {
        sessionRef.current?.stepByPress()
      }
    }

    function keepSplitDrag() {
      return false
    }

    setPan(
      PanResponder.create({
        onStartShouldSetPanResponder: claimSplitDrag,
        onMoveShouldSetPanResponder: claimSplitDrag,
        onPanResponderGrant: rememberSplitGrant,
        onPanResponderMove: dragSplit,
        onPanResponderRelease: endSplitTouch,
        onPanResponderTerminationRequest: keepSplitDrag,
      }),
    )
  }, [])

  useLayoutEffect(function rememberSplitSession() {
    sessionRef.current = {
      orientation: shared.orientation,
      isRightToLeft,
      freeLength: shared.freeLength,
      panelSizes: shared.panelSizes,
      leadingIndex: place.leadingIndex,
      trailingIndex: place.trailingIndex,
      replacePanelSizes: shared.replacePanelSizes,
      stepByPress,
    }
  })

  const handleLook = pickHandleLook(shared.orientation, looks)

  return (
    <View
      accessibilityActions={[
        { name: 'increment', label: words.larger },
        { name: 'decrement', label: words.smaller },
      ]}
      accessibilityLabel={words.panelSize}
      accessible
      aria-valuemax={Math.round(reach.largest)}
      aria-valuemin={Math.round(reach.smallest)}
      aria-valuenow={Math.round(reach.percent)}
      focusable
      hitSlop={design.buttonPaddingHorizontal}
      onAccessibilityAction={moveByScreenReader}
      onBlur={function loseFocus() {
        setIsFocused(false)
      }}
      onFocus={function takeFocus(event) {
        setIsFocused(isKeyboardFocus(event.target))
      }}
      onKeyDown={moveByKey}
      style={[
        looks.handle,
        handleLook,
        style,
        isFocused && looks.focusedHandle,
      ]}
      tabIndex={0}
      {...describeSplitterRole(shared.orientation)}
      {...readPanHandlers(pan)}
    >
      {/* A 1px line is too thin to grab, and web ignores hitSlop. */}
      <View style={pickGrabZoneLook(shared.orientation, looks)} />
      <ResizableHandleGrip
        orientation={shared.orientation}
        withHandle={withHandle}
      />
    </View>
  )
}

// A phone knows no splitter, so there it is a control that takes more and less.
function describeSplitterRole(orientation: ResizableOrientation) {
  if (Platform.OS != 'web') {
    return { accessibilityRole: 'adjustable' as const }
  }

  // The line between two panels in a row stands upright.
  if (orientation == 'horizontal') {
    return { role: 'separator' as const, 'aria-orientation': 'vertical' }
  }

  return { role: 'separator' as const, 'aria-orientation': 'horizontal' }
}

const HANDLE_THICKNESS = 1

// A finger never holds quite still while it presses.
const SMALLEST_MOVE = 4

const EMPTY_FLEX = 0

const handleLayer = 1
const GRAB_REACH = 8

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    group: {
      width: '100%',
      overflow: 'hidden',
    },
    fill: {
      width: '100%',
      flexGrow: 1,
      flexShrink: 1,
      minHeight: EMPTY_FLEX,
    },
    groupAcross: {
      flexDirection: 'row',
    },
    groupDown: {
      flexDirection: 'column',
    },
    panel: {
      minWidth: EMPTY_FLEX,
      minHeight: EMPTY_FLEX,
      overflow: 'hidden',
    },
    handle: {
      zIndex: handleLayer,
      flexGrow: EMPTY_FLEX,
      flexShrink: EMPTY_FLEX,
      backgroundColor: design.border,
      outlineWidth: 0,
    },
    focusedHandle: {
      backgroundColor: design.focusRing,
      boxShadow: `0 0 0 1px ${design.focusRing}`,
    },
    handleAcross: {
      width: HANDLE_THICKNESS,
    },
    handleDown: {
      height: HANDLE_THICKNESS,
    },
    grabAcross: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: -GRAB_REACH,
      right: -GRAB_REACH,
    },
    grabDown: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: -GRAB_REACH,
      bottom: -GRAB_REACH,
    },
    // The grip is out of flow so the handle line stays 1px.
    gripAnchor: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    gripPlate: {
      width: design.switchThumb,
      height: design.controlHeightExtraSmall,
      borderRadius: design.radiusMedium,
      backgroundColor: design.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    gripTurned: {
      transform: [{ rotate: '90deg' }],
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function placePanelSize(percent: number): ViewStyle {
  return {
    flexBasis: EMPTY_FLEX,
    flexGrow: percent,
    flexShrink: EMPTY_FLEX,
  }
}

function pickGroupLook(
  orientation: ResizableOrientation,
  looks: Looks,
): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return looks.groupAcross

    case 'vertical':
      return looks.groupDown
  }
}

function pickGrabZoneLook(
  orientation: ResizableOrientation,
  looks: Looks,
): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return looks.grabAcross

    case 'vertical':
      return looks.grabDown
  }
}

function pickHandleLook(
  orientation: ResizableOrientation,
  looks: Looks,
): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return looks.handleAcross

    case 'vertical':
      return looks.handleDown
  }
}

function pickGripLook(
  orientation: ResizableOrientation,
  looks: Looks,
): StyleProp<ViewStyle> {
  switch (orientation) {
    case 'horizontal':
      return looks.gripPlate

    case 'vertical':
      return [looks.gripPlate, looks.gripTurned]
  }
}

function readAxisLength(
  measure: GroupMeasure,
  orientation: ResizableOrientation,
): number {
  switch (orientation) {
    case 'horizontal':
      return measure.width

    case 'vertical':
      return measure.height
  }
}

function readFreeLength(
  measure: GroupMeasure,
  orientation: ResizableOrientation,
  handleCount: number,
): number {
  const axisLength = readAxisLength(measure, orientation)
  const handleSpan = handleCount * HANDLE_THICKNESS
  const freeLength = axisLength - handleSpan

  const isFreeLengthEmpty = freeLength <= 0

  if (isFreeLengthEmpty) {
    return 0
  }

  return freeLength
}

function readPagePoint(event: GestureResponderEvent): PagePoint {
  return {
    across: event.nativeEvent.pageX,
    down: event.nativeEvent.pageY,
  }
}

function readPixelDelta(
  point: PagePoint,
  grant: DragGrant,
  { orientation, isRightToLeft }: HandleSession,
): number {
  switch (orientation) {
    case 'horizontal':
      // From right to left the first panel stands on the right.
      if (isRightToLeft) {
        return grant.across - point.across
      }

      return point.across - grant.across

    case 'vertical':
      return point.down - grant.down
  }
}

function readDeltaPercent(pixelDelta: number, freeLength: number): number {
  const isLengthEmpty = freeLength == 0

  if (isLengthEmpty) {
    return 0
  }

  return (pixelDelta / freeLength) * FULL_PERCENT
}

function addNumber(total: number, amount: number): number {
  return total + amount
}

function sumNumbers(amounts: readonly number[]): number {
  return amounts.reduce(addNumber, 0)
}

function addMissingDefault(total: number, ask: PanelAsk): number {
  const isMissing = ask.defaultSize == null

  if (isMissing) {
    return total + 1
  }

  return total
}

function countMissingDefaults(asks: readonly PanelAsk[]): number {
  return asks.reduce(addMissingDefault, 0)
}

function addExplicitSize(total: number, ask: PanelAsk): number {
  const defaultSize = ask.defaultSize
  const isMissing = defaultSize == null

  if (isMissing) {
    return total
  }

  return total + defaultSize
}

function sumExplicitSizes(asks: readonly PanelAsk[]): number {
  return asks.reduce(addExplicitSize, 0)
}

function shareEvenPercents(panelCount: number): readonly number[] {
  const isThereNoPanel = panelCount == 0

  if (isThereNoPanel) {
    return []
  }

  const evenPercent = FULL_PERCENT / panelCount

  function readEvenPercent(): number {
    return evenPercent
  }

  return Array.from({ length: panelCount }, readEvenPercent)
}

function scaleToFullPercent(asks: readonly PanelAsk[]): readonly number[] {
  const explicitSum = sumExplicitSizes(asks)

  const isSumEmpty = explicitSum == 0

  if (isSumEmpty) {
    return shareEvenPercents(asks.length)
  }

  function scaleAsk(ask: PanelAsk): number {
    const defaultSize = ask.defaultSize
    const isMissing = defaultSize == null

    if (isMissing) {
      return 0
    }

    return (defaultSize / explicitSum) * FULL_PERCENT
  }

  return asks.map(scaleAsk)
}

function shareLeftoverPercents(
  asks: readonly PanelAsk[],
  explicitSum: number,
  missingCount: number,
): readonly number[] {
  const leftover = FULL_PERCENT - explicitSum
  const eachMissing = leftover / missingCount

  function readPercent(ask: PanelAsk): number {
    const defaultSize = ask.defaultSize
    const isMissing = defaultSize == null

    if (isMissing) {
      return eachMissing
    }

    return defaultSize
  }

  return asks.map(readPercent)
}

function assignRawPercents(asks: readonly PanelAsk[]): readonly number[] {
  const missingCount = countMissingDefaults(asks)

  const isNoneMissing = missingCount == 0

  if (isNoneMissing) {
    return scaleToFullPercent(asks)
  }

  const explicitSum = sumExplicitSizes(asks)

  const isOverfull = explicitSum > FULL_PERCENT

  if (isOverfull) {
    return scaleToFullPercent(asks)
  }

  return shareLeftoverPercents(asks, explicitSum, missingCount)
}

function listDeficits(
  percents: readonly number[],
  asks: readonly PanelAsk[],
): readonly number[] {
  function readDeficit(percent: number, panelIndex: number): number {
    const ask = asks[panelIndex]

    const isAskMissing = ask == null

    if (isAskMissing) {
      return 0
    }

    const gap = ask.minSize - percent

    const isAboveMin = gap <= 0

    if (isAboveMin) {
      return 0
    }

    return gap
  }

  return percents.map(readDeficit)
}

function listSlacks(
  percents: readonly number[],
  asks: readonly PanelAsk[],
): readonly number[] {
  function readSlack(percent: number, panelIndex: number): number {
    const ask = asks[panelIndex]

    const isAskMissing = ask == null

    if (isAskMissing) {
      return 0
    }

    const room = percent - ask.minSize

    const isAtMin = room <= 0

    if (isAtMin) {
      return 0
    }

    return room
  }

  return percents.map(readSlack)
}

function liftPercentsToMinSize(
  percents: readonly number[],
  asks: readonly PanelAsk[],
): readonly number[] {
  const deficits = listDeficits(percents, asks)
  const slacks = listSlacks(percents, asks)
  const totalDeficit = sumNumbers(deficits)
  const totalSlack = sumNumbers(slacks)

  const isAlreadyFitting = totalDeficit == 0

  if (isAlreadyFitting) {
    return percents
  }

  const isThereNoSlack = totalSlack == 0

  if (isThereNoSlack) {
    return percents
  }

  const moved = Math.min(totalDeficit, totalSlack)

  function liftOne(percent: number, panelIndex: number): number {
    const deficit = deficits[panelIndex] ?? 0
    const slack = slacks[panelIndex] ?? 0

    const isShort = deficit > 0

    if (isShort) {
      const share = (deficit / totalDeficit) * moved

      return percent + share
    }

    const hasSlack = slack > 0

    if (hasSlack) {
      const share = (slack / totalSlack) * moved

      return percent - share
    }

    return percent
  }

  return percents.map(liftOne)
}

function sharePanelPercents(asks: readonly PanelAsk[]): readonly number[] {
  const isThereNoPanel = asks.length == 0

  if (isThereNoPanel) {
    return []
  }

  const rawPercents = assignRawPercents(asks)

  return liftPercentsToMinSize(rawPercents, asks)
}

function createPanelSizes(asks: readonly PanelAsk[]): readonly PanelSize[] {
  const percents = sharePanelPercents(asks)

  function pairSize(ask: PanelAsk, panelIndex: number): PanelSize {
    const percent = percents[panelIndex]

    const isPercentMissing = percent == null

    if (isPercentMissing) {
      return { percent: 0, minSize: ask.minSize }
    }

    return { percent, minSize: ask.minSize }
  }

  return asks.map(pairSize)
}

// Panels that stay keep their shares of each other, and a new one asks for its
// own size or an even share.
function reshareSizes(
  heldLayout: GroupLayout,
  placements: readonly ChildPlacement[],
): readonly PanelSize[] {
  const panelKeys = listPanelKeys(placements)
  const asks = listPanelAsks(placements)
  const evenPercent = FULL_PERCENT / asks.length

  const nextAsks = asks.map(function keepHeldShare(ask, panelIndex) {
    const panelKey = panelKeys[panelIndex] ?? ''
    const heldIndex = heldLayout.panelKeys.indexOf(panelKey)
    const heldSize = heldLayout.panelSizes[heldIndex]

    if (heldSize != null) {
      return { defaultSize: heldSize.percent, minSize: ask.minSize }
    }

    if (ask.defaultSize == null) {
      return { defaultSize: evenPercent, minSize: ask.minSize }
    }

    return ask
  })

  return createPanelSizes(nextAsks)
}

function readIndexedPanelSize(
  panelSizes: readonly PanelSize[],
  panelIndex: number,
): PanelSize {
  const panelSize = panelSizes[panelIndex]

  const isMissingSize = panelSize == null

  if (isMissingSize) {
    throw new Error('ResizablePanel has no size in its group')
  }

  return panelSize
}

function readSplitReach(
  panelSizes: readonly PanelSize[],
  { leadingIndex, trailingIndex }: HandlePlace,
): SplitReach {
  const leading = panelSizes[leadingIndex]
  const trailing = panelSizes[trailingIndex]

  // A handle at the edge has nothing to share.
  if (leading == null || trailing == null) {
    return { percent: 0, smallest: 0, largest: 0 }
  }

  return {
    percent: leading.percent,
    smallest: leading.minSize,
    largest: leading.percent + trailing.percent - trailing.minSize,
  }
}

function clampSplit(clamp: SplitClamp): SplitPair {
  const isLeadingTooSmall = clamp.leadingPercent < clamp.leadingMin

  if (isLeadingTooSmall) {
    return {
      leadingPercent: clamp.leadingMin,
      trailingPercent: clamp.pairSum - clamp.leadingMin,
    }
  }

  const isTrailingTooSmall = clamp.trailingPercent < clamp.trailingMin

  if (isTrailingTooSmall) {
    return {
      leadingPercent: clamp.pairSum - clamp.trailingMin,
      trailingPercent: clamp.trailingMin,
    }
  }

  return {
    leadingPercent: clamp.leadingPercent,
    trailingPercent: clamp.trailingPercent,
  }
}

function replaceSplitPair(
  panelSizes: readonly PanelSize[],
  leadingIndex: number,
  trailingIndex: number,
  pair: SplitPair,
): readonly PanelSize[] {
  function replaceOne(panelSize: PanelSize, panelIndex: number): PanelSize {
    const isLeading = panelIndex == leadingIndex

    if (isLeading) {
      return { percent: pair.leadingPercent, minSize: panelSize.minSize }
    }

    const isTrailing = panelIndex == trailingIndex

    if (isTrailing) {
      return { percent: pair.trailingPercent, minSize: panelSize.minSize }
    }

    return panelSize
  }

  return panelSizes.map(replaceOne)
}

function slideSplit(drag: SplitDrag): readonly PanelSize[] {
  const isDeltaEmpty = drag.deltaPercent == 0

  if (isDeltaEmpty) {
    return drag.panelSizes
  }

  const leading = drag.panelSizes[drag.leadingIndex]
  const trailing = drag.panelSizes[drag.trailingIndex]

  const isLeadingMissing = leading == null

  if (isLeadingMissing) {
    return drag.panelSizes
  }

  const isTrailingMissing = trailing == null

  if (isTrailingMissing) {
    return drag.panelSizes
  }

  const pairSum = leading.percent + trailing.percent
  const minSum = leading.minSize + trailing.minSize

  const isPairTooTight = pairSum < minSum

  if (isPairTooTight) {
    return drag.panelSizes
  }

  const leadingPercent = leading.percent + drag.deltaPercent
  const trailingPercent = trailing.percent - drag.deltaPercent
  const pair = clampSplit({
    leadingPercent,
    trailingPercent,
    leadingMin: leading.minSize,
    trailingMin: trailing.minSize,
    pairSum,
  })

  return replaceSplitPair(
    drag.panelSizes,
    drag.leadingIndex,
    drag.trailingIndex,
    pair,
  )
}

function readElementKey(element: ReactElement, fallback: string): string {
  const elementKey = element.key

  const isKeyMissing = elementKey == null

  if (isKeyMissing) {
    return fallback
  }

  return String(elementKey)
}

function isPanelElement(
  element: ReactElement,
): element is ReactElement<ResizablePanelProps> {
  return element.type == ResizablePanel
}

function isHandleElement(element: ReactElement): boolean {
  return element.type == ResizableHandle
}

function readPanelAsk(element: ReactElement<ResizablePanelProps>): PanelAsk {
  const defaultSize = element.props.defaultSize ?? null
  const passedMin = element.props.minSize

  const isMinMissing = passedMin == null

  if (isMinMissing) {
    return { defaultSize, minSize: defaultMinSize }
  }

  return { defaultSize, minSize: passedMin }
}

// Sizes are read from the elements so the first paint already shares the row.
function readChildPlacement(
  node: ReactNode,
  panelCount: number,
): ChildPlacement {
  const isElement = isValidElement(node)

  if (isElement == false) {
    return { kind: 'other', child: node }
  }

  const isPanel = isPanelElement(node)

  if (isPanel) {
    const childKey = readElementKey(node, `panel-${panelCount}`)
    const ask = readPanelAsk(node)

    return {
      kind: 'panel',
      panelIndex: panelCount,
      childKey,
      ask,
      child: node,
    }
  }

  const isHandle = isHandleElement(node)

  if (isHandle) {
    const leadingIndex = panelCount - 1
    const childKey = readElementKey(node, `handle-${leadingIndex}`)

    return {
      kind: 'handle',
      leadingIndex,
      trailingIndex: panelCount,
      childKey,
      child: node,
    }
  }

  return { kind: 'other', child: node }
}

function placeNextChild(walk: PlacementWalk, node: ReactNode): PlacementWalk {
  const placement = readChildPlacement(node, walk.panelCount)
  const placements = [...walk.placements, placement]

  const isPanel = placement.kind == 'panel'

  if (isPanel) {
    return { placements, panelCount: walk.panelCount + 1 }
  }

  return { placements, panelCount: walk.panelCount }
}

function listChildPlacements(children: ReactNode): readonly ChildPlacement[] {
  const nodes = Children.toArray(children)
  const startWalk: PlacementWalk = { placements: [], panelCount: 0 }
  const walked = nodes.reduce(placeNextChild, startWalk)

  return walked.placements
}

function listPanelAsks(
  placements: readonly ChildPlacement[],
): readonly PanelAsk[] {
  function readAsk(placement: ChildPlacement): PanelAsk | null {
    const isPanel = placement.kind == 'panel'

    if (isPanel == false) {
      return null
    }

    return placement.ask
  }

  function isAsk(ask: PanelAsk | null): ask is PanelAsk {
    return ask != null
  }

  const asks = placements.map(readAsk)

  return asks.filter(isAsk)
}

function listPanelKeys(
  placements: readonly ChildPlacement[],
): readonly string[] {
  const panels = placements.filter(function isPanelPlacement(placement) {
    return placement.kind == 'panel'
  })

  return panels.map(function readPanelKey(panel) {
    return panel.childKey
  })
}

function countHandles(placements: readonly ChildPlacement[]): number {
  function addHandle(total: number, placement: ChildPlacement): number {
    const isHandle = placement.kind == 'handle'

    if (isHandle) {
      return total + 1
    }

    return total
  }

  return placements.reduce(addHandle, 0)
}

function useResizableShare(): ResizableShare {
  const shared = useContext(SharedResizable)

  const isMissingShare = shared == null

  if (isMissingShare) {
    throw new Error('Resizable parts must sit inside ResizablePanelGroup')
  }

  return shared
}

function usePanelPlace(): PanelPlace {
  const place = useContext(SharedPanelPlace)

  const isMissingPlace = place == null

  if (isMissingPlace) {
    throw new Error('ResizablePanel must sit inside ResizablePanelGroup')
  }

  return place
}

function useHandlePlace(): HandlePlace {
  const place = useContext(SharedHandlePlace)

  const isMissingPlace = place == null

  if (isMissingPlace) {
    throw new Error('ResizableHandle must sit inside ResizablePanelGroup')
  }

  return place
}

function readPanHandlers(pan: ReturnType<typeof PanResponder.create> | null) {
  const isPanMissing = pan == null

  if (isPanMissing) {
    return {}
  }

  return pan.panHandlers
}

const FULL_PERCENT = 100

const EMPTY_MEASURE: GroupMeasure = { width: 0, height: 0 }

const SharedResizable = createContext<ResizableShare | null>(null)
const SharedPanelPlace = createContext<PanelPlace | null>(null)
const SharedHandlePlace = createContext<HandlePlace | null>(null)

const defaultMinSize = 10

prepareLooks(describeLooks)
