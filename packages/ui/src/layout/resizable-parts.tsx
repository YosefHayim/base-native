// How a resizable group works. How it looks is in resizable.tsx.
import {
  Children,
  createContext,
  isValidElement,
  type JSXElementConstructor,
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

import type { SomeWords } from '../design/language'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  createPanelSizes,
  type GroupLayout,
  type HandlePlace,
  type PanelAsk,
  type PanelSize,
  readDeltaPercent,
  readSplitReach,
  reshareSizes,
  slideSplit,
} from './resizable-shares'
import {
  describeSplitSize,
  type ResizableOrientation,
  readKeyPercent,
  readPressPercent,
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

export interface ResizablePanelGroupProps {
  children: ReactNode
  orientation?: ResizableOrientation
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ResizableGroupBoxProps extends ResizablePanelGroupProps {
  // Which children are panels and which are handles.
  panelType: JSXElementConstructor<ResizablePanelProps>
  handleType: JSXElementConstructor<ResizableHandleProps>
  handleThickness: number
  rootStyle: StyleProp<ViewStyle>
  fillStyle: StyleProp<ViewStyle>
  acrossStyle: StyleProp<ViewStyle>
  downStyle: StyleProp<ViewStyle>
}

export interface ResizablePanelProps {
  children: ReactNode
  defaultSize?: number
  minSize?: number
  style?: StyleProp<ViewStyle>
}

interface ResizablePanelBoxProps extends ResizablePanelProps {
  panelStyle: StyleProp<ViewStyle>
}

export interface ResizableHandleProps {
  withHandle?: boolean
  // What a screen reader calls it: "Width of the notes".
  label?: string
  words?: SomeWords<ResizableWords>
  style?: StyleProp<ViewStyle>
}

interface ResizableSplitterProps extends ResizableHandleProps {
  gripIcon: ReactNode
  grabReach: number
  // How far a finger still reaches it on a phone.
  hitSlop: number
  lineStyle: StyleProp<ViewStyle>
  acrossStyle: StyleProp<ViewStyle>
  downStyle: StyleProp<ViewStyle>
  gripStyle: StyleProp<ViewStyle>
  gripTurnedStyle: StyleProp<ViewStyle>
}

interface GroupMeasure {
  width: number
  height: number
}

interface PagePoint {
  across: number
  down: number
}

interface DragGrant extends PagePoint {
  panelSizes: readonly PanelSize[]
  hasMoved: boolean
}

interface PanelPlacement {
  kind: 'panel'
  panelIndex: number
  childKey: string
  ask: PanelAsk
  child: ReactElement
}

interface HandlePlacement extends HandlePlace {
  kind: 'handle'
  childKey: string
  child: ReactElement
}

interface OtherPlacement {
  kind: 'other'
  child: ReactNode
}

type ChildPlacement = PanelPlacement | HandlePlacement | OtherPlacement

interface ChildTypes {
  panelType: JSXElementConstructor<ResizablePanelProps>
  handleType: JSXElementConstructor<ResizableHandleProps>
}

interface PanelPlace {
  panelIndex: number
}

interface ResizableShare {
  orientation: ResizableOrientation
  panelSizes: readonly PanelSize[]
  freeLength: number
  replacePanelSizes: (nextSizes: readonly PanelSize[]) => void
}

interface HandleSession extends HandlePlace {
  orientation: ResizableOrientation
  isRightToLeft: boolean
  freeLength: number
  panelSizes: readonly PanelSize[]
  replacePanelSizes: (nextSizes: readonly PanelSize[]) => void
  stepByPress: () => void
}

// A finger never holds quite still while it presses.
const SMALLEST_MOVE = 4

const DEFAULT_MIN_SIZE = 10

export function ResizableGroupBox({
  children,
  orientation = 'horizontal',
  style,
  entrance,
  panelType,
  handleType,
  handleThickness,
  rootStyle,
  fillStyle,
  acrossStyle,
  downStyle,
}: ResizableGroupBoxProps) {
  const placements = listChildPlacements(children, { panelType, handleType })
  const handles = placements.filter(function isHandlePlacement(placement) {
    return placement.kind == 'handle'
  })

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
    const asks = listPanelAsks(placements)

    panelSizes = reshareSizes(heldLayout, panelKeys, asks)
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

  const handleSpan = handles.length * handleThickness
  const freeLength = readFreeLength(groupMeasure, orientation, handleSpan)
  const isAcross = orientation == 'horizontal'

  const shared: ResizableShare = {
    orientation,
    panelSizes,
    freeLength,
    replacePanelSizes,
  }

  return (
    <Entrance preset={entrance} style={[rootStyle, style]}>
      <SharedResizable value={shared}>
        <View
          onLayout={rememberGroupLayout}
          style={[fillStyle, isAcross && acrossStyle, !isAcross && downStyle]}
        >
          {placements.map(showPlacement)}
        </View>
      </SharedResizable>
    </Entrance>
  )
}

export function ResizablePanelBox({
  children,
  style,
  panelStyle,
}: ResizablePanelBoxProps) {
  const shared = useResizableShare()
  const place = usePanelPlace()
  const panelSize = readIndexedPanelSize(shared.panelSizes, place.panelIndex)
  const sizeLook = {
    flexBasis: 0,
    flexGrow: panelSize.percent,
    flexShrink: 0,
  }

  return <View style={[panelStyle, sizeLook, style]}>{children}</View>
}

export function ResizableSplitter({
  withHandle = false,
  label,
  words: passedWords,
  style,
  gripIcon,
  grabReach,
  hitSlop,
  lineStyle,
  acrossStyle,
  downStyle,
  gripStyle,
  gripTurnedStyle,
}: ResizableSplitterProps) {
  const words = useWords('resizable', englishWords, {
    ...passedWords,
    panelSize: label ?? passedWords?.panelSize,
  })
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

  const isAcross = shared.orientation == 'horizontal'
  const grabZone = createGrabZone(shared.orientation, grabReach)

  return (
    <View
      accessibilityActions={[
        { name: 'increment', label: words.larger },
        { name: 'decrement', label: words.smaller },
      ]}
      accessibilityLabel={words.panelSize}
      accessible
      focusable
      hitSlop={hitSlop}
      onAccessibilityAction={moveByScreenReader}
      onKeyDown={moveByKey}
      style={[
        lineStyle,
        isAcross && acrossStyle,
        !isAcross && downStyle,
        style,
      ]}
      tabIndex={0}
      {...describeSplitterRole(shared.orientation)}
      {...describeSplitSize(reach, Platform.OS)}
      {...pan?.panHandlers}
    >
      {/* A 1px line is too thin to grab, and web ignores hitSlop. */}
      <View style={grabZone} />
      {withHandle && (
        // The grip is out of flow so the handle line stays 1px.
        <View pointerEvents="none" style={styles.gripAnchor}>
          <View style={[gripStyle, !isAcross && gripTurnedStyle]}>
            {gripIcon}
          </View>
        </View>
      )}
    </View>
  )
}

function createGrabZone(
  orientation: ResizableOrientation,
  grabReach: number,
): StyleProp<ViewStyle> {
  switch (orientation) {
    case 'horizontal':
      return [styles.grabAcross, { left: -grabReach, right: -grabReach }]

    case 'vertical':
      return [styles.grabDown, { top: -grabReach, bottom: -grabReach }]
  }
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

function readFreeLength(
  measure: GroupMeasure,
  orientation: ResizableOrientation,
  handleSpan: number,
): number {
  let axisLength = measure.width

  if (orientation == 'vertical') {
    axisLength = measure.height
  }

  return Math.max(axisLength - handleSpan, 0)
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

function readElementKey(element: ReactElement, fallback: string): string {
  const elementKey = element.key

  if (elementKey == null) {
    return fallback
  }

  return String(elementKey)
}

// Sizes are read from the elements so the first paint already shares the row.
function listChildPlacements(
  children: ReactNode,
  { panelType, handleType }: ChildTypes,
): readonly ChildPlacement[] {
  const placements: ChildPlacement[] = []
  let panelCount = 0

  for (const node of Children.toArray(children)) {
    if (isValidElement<ResizablePanelProps>(node) == false) {
      placements.push({ kind: 'other', child: node })
      continue
    }

    if (node.type == panelType) {
      placements.push({
        kind: 'panel',
        panelIndex: panelCount,
        childKey: readElementKey(node, `panel-${panelCount}`),
        ask: {
          defaultSize: node.props.defaultSize ?? null,
          minSize: node.props.minSize ?? DEFAULT_MIN_SIZE,
        },
        child: node,
      })
      panelCount += 1
      continue
    }

    if (node.type == handleType) {
      const leadingIndex = panelCount - 1

      placements.push({
        kind: 'handle',
        leadingIndex,
        trailingIndex: panelCount,
        childKey: readElementKey(node, `handle-${leadingIndex}`),
        child: node,
      })
      continue
    }

    placements.push({ kind: 'other', child: node })
  }

  return placements
}

function listPanelAsks(
  placements: readonly ChildPlacement[],
): readonly PanelAsk[] {
  const panels = placements.filter(isPanelPlacement)

  return panels.map(function readAsk(panel) {
    return panel.ask
  })
}

function listPanelKeys(
  placements: readonly ChildPlacement[],
): readonly string[] {
  const panels = placements.filter(isPanelPlacement)

  return panels.map(function readPanelKey(panel) {
    return panel.childKey
  })
}

function isPanelPlacement(
  placement: ChildPlacement,
): placement is PanelPlacement {
  return placement.kind == 'panel'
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

const EMPTY_MEASURE: GroupMeasure = { width: 0, height: 0 }

const SharedResizable = createContext<ResizableShare | null>(null)
const SharedPanelPlace = createContext<PanelPlace | null>(null)
const SharedHandlePlace = createContext<HandlePlace | null>(null)

const styles = StyleSheet.create({
  grabAcross: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  grabDown: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  gripAnchor: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
