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
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { GripIcon } from '../icons/single/grip-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  describeSplitSize,
  type ResizableOrientation,
  readKeyPercent,
  readPressPercent,
  type SplitReach,
  STEP_PERCENT,
} from './resizable-steps'

interface ResizableWords {
  panelSize: string
  smaller: string
  larger: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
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
  words?: SomeWords<ResizableWords>
  style?: StyleProp<ViewStyle>
}

function showPlacement(placement: ChildPlacement): ReactNode {
  switch (placement.kind) {
    case 'panel':
      return (
        <SharedPanelPlace
          key={placement.childKey}
          value={{ panelIndex: placement.panelIndex }}
        >
          {placement.child}
        </SharedPanelPlace>
      )

    case 'handle':
      return (
        <SharedHandlePlace
          key={placement.childKey}
          value={{
            leadingIndex: placement.leadingIndex,
            trailingIndex: placement.trailingIndex,
          }}
        >
          {placement.child}
        </SharedHandlePlace>
      )

    case 'other':
      return placement.child
  }
}

function ResizableGrip({ orientation }: ResizableGripProps) {
  const styles = useStyles(createStyles)
  const gripLook = pickGripLook(orientation, styles)

  return (
    <View pointerEvents="none" style={styles.gripAnchor}>
      <View style={gripLook}>
        <GripIcon width={16} />
      </View>
    </View>
  )
}

function ResizableHandleGrip({
  orientation,
  withHandle,
}: ResizableHandleGripProps) {
  if (withHandle == false) {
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
  const styles = useStyles(createStyles)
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
      if (current.width != nextMeasure.width) {
        return nextMeasure
      }

      if (current.height == nextMeasure.height) {
        return current
      }

      return nextMeasure
    }

    setGroupMeasure(keepMeasure)
  }

  const freeLength = readFreeLength(groupMeasure, orientation, handleCount)
  const groupLook = pickGroupLook(orientation, styles)

  const shared: ResizableShare = {
    orientation,
    panelSizes,
    freeLength,
    replacePanelSizes,
  }

  return (
    <Entrance preset={entrance} style={[styles.group, style]}>
      <SharedResizable value={shared}>
        <View onLayout={rememberGroupLayout} style={[styles.fill, groupLook]}>
          {placements.map(showPlacement)}
        </View>
      </SharedResizable>
    </Entrance>
  )
}

export function ResizablePanel({ children, style }: ResizablePanelProps) {
  const styles = useStyles(createStyles)
  const shared = useResizableShare()
  const place = usePanelPlace()
  const panelSize = readIndexedPanelSize(shared.panelSizes, place.panelIndex)
  const sizeLook = placePanelSize(panelSize.percent)

  return <View style={[styles.panel, sizeLook, style]}>{children}</View>
}

export function ResizableHandle({
  withHandle = false,
  label,
  words: passedWords,
  style,
}: ResizableHandleProps) {
  const words = useWords('resizable', englishWords, {
    ...passedWords,
    panelSize: label ?? passedWords?.panelSize,
  })
  const styles = useStyles(createStyles)
  const design = useDesign()
  const shared = useResizableShare()
  const place = useHandlePlace()
  const isRightToLeft = useRightToLeft()
  const grantRef = useRef<DragGrant | null>(null)
  const sessionRef = useRef<HandleSession | null>(null)
  const percentBeforeEnter = useRef<number | null>(null)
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
    const { key, altKey, ctrlKey, metaKey } = event.nativeEvent

    // Alt and an arrow go back a page, so these belong to the browser.
    if (altKey || ctrlKey || metaKey) {
      return
    }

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

      if (handleSession == null) {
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

      if (grant == null) {
        return
      }

      if (handleSession == null) {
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

  const handleLook = pickHandleLook(shared.orientation, styles)

  return (
    <View
      accessibilityActions={[
        { name: 'increment', label: words.larger },
        { name: 'decrement', label: words.smaller },
      ]}
      accessibilityLabel={words.panelSize}
      accessible
      focusable
      hitSlop={design.buttonPaddingHorizontal}
      onAccessibilityAction={moveByScreenReader}
      onKeyDown={moveByKey}
      style={[styles.handle, handleLook, style]}
      tabIndex={0}
      {...describeSplitterRole(shared.orientation)}
      {...describeSplitSize(reach, Platform.OS)}
      {...readPanHandlers(pan)}
    >
      {/* A 1px line is too thin to grab, and web ignores hitSlop. */}
      <View style={pickGrabZoneLook(shared.orientation, styles)} />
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

  return {
    role: 'separator' as const,
    'aria-orientation': readLineDirection(orientation),
  }
}

// The line between two panels in a row stands upright.
function readLineDirection(
  orientation: ResizableOrientation,
): ResizableOrientation {
  if (orientation == 'horizontal') {
    return 'vertical'
  }

  return 'horizontal'
}

const HANDLE_THICKNESS = 1

// A finger never holds quite still while it presses.
const SMALLEST_MOVE = 4

const GRAB_REACH = 8

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    group: {
      width: '100%',
      overflow: 'hidden',
    },
    fill: {
      width: '100%',
      flexGrow: 1,
      flexShrink: 1,
      minHeight: 0,
    },
    groupAcross: {
      flexDirection: 'row',
    },
    groupDown: {
      flexDirection: 'column',
    },
    panel: {
      minWidth: 0,
      minHeight: 0,
      overflow: 'hidden',
    },
    handle: {
      zIndex: 1,
      flexGrow: 0,
      flexShrink: 0,
      backgroundColor: design.border,
      // The mark of the keyboard makes the thin line one wide line.
      outlineOffset: 0,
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

  return styles
}

type Styles = ReturnType<typeof createStyles>

function placePanelSize(percent: number): ViewStyle {
  return {
    flexBasis: 0,
    flexGrow: percent,
    flexShrink: 0,
  }
}

function pickGroupLook(
  orientation: ResizableOrientation,
  styles: Styles,
): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return styles.groupAcross

    case 'vertical':
      return styles.groupDown
  }
}

function pickGrabZoneLook(
  orientation: ResizableOrientation,
  styles: Styles,
): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return styles.grabAcross

    case 'vertical':
      return styles.grabDown
  }
}

function pickHandleLook(
  orientation: ResizableOrientation,
  styles: Styles,
): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return styles.handleAcross

    case 'vertical':
      return styles.handleDown
  }
}

function pickGripLook(
  orientation: ResizableOrientation,
  styles: Styles,
): StyleProp<ViewStyle> {
  switch (orientation) {
    case 'horizontal':
      return styles.gripPlate

    case 'vertical':
      return [styles.gripPlate, styles.gripTurned]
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

  if (freeLength <= 0) {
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
  if (freeLength == 0) {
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
  if (ask.defaultSize == null) {
    return total + 1
  }

  return total
}

function countMissingDefaults(asks: readonly PanelAsk[]): number {
  return asks.reduce(addMissingDefault, 0)
}

function addExplicitSize(total: number, ask: PanelAsk): number {
  const defaultSize = ask.defaultSize

  if (defaultSize == null) {
    return total
  }

  return total + defaultSize
}

function sumExplicitSizes(asks: readonly PanelAsk[]): number {
  return asks.reduce(addExplicitSize, 0)
}

function shareEvenPercents(panelCount: number): readonly number[] {
  if (panelCount == 0) {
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

  if (explicitSum == 0) {
    return shareEvenPercents(asks.length)
  }

  function scaleAsk(ask: PanelAsk): number {
    const defaultSize = ask.defaultSize

    if (defaultSize == null) {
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

    if (defaultSize == null) {
      return eachMissing
    }

    return defaultSize
  }

  return asks.map(readPercent)
}

function assignRawPercents(asks: readonly PanelAsk[]): readonly number[] {
  const missingCount = countMissingDefaults(asks)

  if (missingCount == 0) {
    return scaleToFullPercent(asks)
  }

  const explicitSum = sumExplicitSizes(asks)

  if (explicitSum > FULL_PERCENT) {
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

    if (ask == null) {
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

    if (ask == null) {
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

  if (totalSlack == 0) {
    return percents
  }

  const moved = Math.min(totalDeficit, totalSlack)

  function liftOne(percent: number, panelIndex: number): number {
    const deficit = deficits[panelIndex] ?? 0
    const slack = slacks[panelIndex] ?? 0

    if (deficit > 0) {
      const share = (deficit / totalDeficit) * moved

      return percent + share
    }

    if (slack > 0) {
      const share = (slack / totalSlack) * moved

      return percent - share
    }

    return percent
  }

  return percents.map(liftOne)
}

function sharePanelPercents(asks: readonly PanelAsk[]): readonly number[] {
  if (asks.length == 0) {
    return []
  }

  const rawPercents = assignRawPercents(asks)

  return liftPercentsToMinSize(rawPercents, asks)
}

function createPanelSizes(asks: readonly PanelAsk[]): readonly PanelSize[] {
  const percents = sharePanelPercents(asks)

  function pairSize(ask: PanelAsk, panelIndex: number): PanelSize {
    const percent = percents[panelIndex]

    if (percent == null) {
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

  if (panelSize == null) {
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
  if (clamp.leadingPercent < clamp.leadingMin) {
    return {
      leadingPercent: clamp.leadingMin,
      trailingPercent: clamp.pairSum - clamp.leadingMin,
    }
  }

  if (clamp.trailingPercent < clamp.trailingMin) {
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
    if (panelIndex == leadingIndex) {
      return { percent: pair.leadingPercent, minSize: panelSize.minSize }
    }

    if (panelIndex == trailingIndex) {
      return { percent: pair.trailingPercent, minSize: panelSize.minSize }
    }

    return panelSize
  }

  return panelSizes.map(replaceOne)
}

function slideSplit(drag: SplitDrag): readonly PanelSize[] {
  if (drag.deltaPercent == 0) {
    return drag.panelSizes
  }

  const leading = drag.panelSizes[drag.leadingIndex]
  const trailing = drag.panelSizes[drag.trailingIndex]

  if (leading == null) {
    return drag.panelSizes
  }

  if (trailing == null) {
    return drag.panelSizes
  }

  const pairSum = leading.percent + trailing.percent
  const minSum = leading.minSize + trailing.minSize

  if (pairSum < minSum) {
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

  if (elementKey == null) {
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

  if (passedMin == null) {
    return { defaultSize, minSize: defaultMinSize }
  }

  return { defaultSize, minSize: passedMin }
}

// Sizes are read from the elements so the first paint already shares the row.
function readChildPlacement(
  node: ReactNode,
  panelCount: number,
): ChildPlacement {
  if (isValidElement(node) == false) {
    return { kind: 'other', child: node }
  }

  if (isPanelElement(node)) {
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

  if (isHandleElement(node)) {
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

  if (placement.kind == 'panel') {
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
    if (placement.kind != 'panel') {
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
    if (placement.kind == 'handle') {
      return total + 1
    }

    return total
  }

  return placements.reduce(addHandle, 0)
}

function useResizableShare(): ResizableShare {
  const shared = useContext(SharedResizable)

  if (shared == null) {
    throw new Error('Resizable parts must sit inside ResizablePanelGroup')
  }

  return shared
}

function usePanelPlace(): PanelPlace {
  const place = useContext(SharedPanelPlace)

  if (place == null) {
    throw new Error('ResizablePanel must sit inside ResizablePanelGroup')
  }

  return place
}

function useHandlePlace(): HandlePlace {
  const place = useContext(SharedHandlePlace)

  if (place == null) {
    throw new Error('ResizableHandle must sit inside ResizablePanelGroup')
  }

  return place
}

function readPanHandlers(pan: ReturnType<typeof PanResponder.create> | null) {
  if (pan == null) {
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

prepareStyles(createStyles)
