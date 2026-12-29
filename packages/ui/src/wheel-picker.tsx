import {
  type Dispatch,
  type SetStateAction,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  PanResponder,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { Button } from './button'
import type { Design } from './design'
import {
  prepareLooks,
  useDesign,
  useLooks,
  useVibration,
} from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import type { SharedWords, SomeWords } from './language'
import { Text } from './text'
import { useTimeScale } from './use-reduced-motion'
import { useWords } from './use-words'
import {
  keepRecentMoves,
  readFlickSpeed,
  readRollDistance,
  readRollMilliseconds,
  type WheelMove,
} from './wheel-picker-roll'
import { useScrollTurns } from './wheel-picker-scroll'

// Five slots keep the resting choice in the middle.
const VISIBLE_CHOICE_COUNT = 5
const CENTER_SLOT = 2
const SNAP_MILLISECONDS = 200
// A turned mouse wheel sends its steps closer together than this.
const TURN_MILLISECONDS = 120
const TOOLBAR_SLOT = 80
// In less room the title stands on its own line above the buttons.
const ONE_LINE_TOOLBAR = 340
const FAR_CHOICE_OPACITY = 0.45
// Digits stay in a narrow column. A longer word takes twice that share
// so the resting label is not clipped on a phone-width preview.
const SHORT_LABEL_LENGTH = 3

export interface WheelChoice {
  id: string
  label: string
}

export interface WheelColumn {
  id: string
  choices: readonly WheelChoice[]
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    wheelPicker: WheelPickerWords
  }
}

export interface WheelPickerWords extends Pick<SharedWords, 'cancel'> {
  title: string
  confirm: string
}

const englishWords = {
  title: 'Choose',
  confirm: 'Confirm',
}

interface WheelPickerProps {
  columns: readonly WheelColumn[]
  words?: SomeWords<WheelPickerWords>
  value?: readonly string[]
  defaultValue?: readonly string[]
  open?: boolean
  defaultOpen?: boolean
  onConfirm?: (chosenIds: readonly string[]) => void
  onCancel?: () => void
  onOpenChange?: (nextOpen: boolean) => void
  entrance?: EntrancePreset
  style?: StyleProp<ViewStyle>
}

interface WheelDrag {
  grantDown: number
  grantTravel: number
  isDragging: boolean
  // Also while it rolls on after a hand let go.
  isTurnedByHand: boolean
  moves: readonly WheelMove[]
  snap: ReturnType<typeof Animated.timing> | null
  travel: number
  turnEnd: ReturnType<typeof setTimeout> | null
}

interface WheelLaneSession {
  choiceCount: number
  choiceHeight: number
  drag: WheelDrag
  timeScale: number
  onRestChoice: (nextIndex: number) => void
  setShownIndex: Dispatch<SetStateAction<number>>
  shift: Animated.Value
}

interface WheelColumnLaneProps {
  choices: readonly WheelChoice[]
  onRestChoice: (nextIndex: number) => void
  restingIndex: number
}

export function WheelPicker({
  columns,
  words: ownWords,
  value,
  defaultValue,
  open,
  defaultOpen = false,
  onConfirm,
  onCancel,
  onOpenChange,
  entrance,
  style,
}: WheelPickerProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('wheelPicker', englishWords, ownWords)
  const passedChosen = value ?? null
  const passedDefaultChosen = defaultValue ?? null
  const passedOpen = open ?? null
  const confirmPick = onConfirm ?? null
  const cancelPick = onCancel ?? null
  const changeOpen = onOpenChange ?? null
  const [heldOpen, setHeldOpen] = useState(function createHeldOpen() {
    return defaultOpen
  })
  const [heldIds, setHeldIds] = useState(function createHeldIds() {
    return pickInitialIds(columns, passedDefaultChosen)
  })
  const [draftIndexes, setDraftIndexes] = useState(
    function createDraftIndexes() {
      const startingIds = pickSettledIds(
        passedChosen,
        pickInitialIds(columns, passedDefaultChosen),
      )

      return pickColumnIndexes(columns, startingIds)
    },
  )

  const appWindow = useWindowDimensions()
  const [measuredWidth, setMeasuredWidth] = useState<number | null>(null)
  const toolbarWidth = measuredWidth ?? appWindow.width

  const isOpen = pickShownOpen(passedOpen, heldOpen)

  function measureToolbar(event: LayoutChangeEvent) {
    setMeasuredWidth(event.nativeEvent.layout.width)
  }

  function closePicker() {
    const isControlled = passedOpen != null

    if (isControlled == false) {
      setHeldOpen(false)
    }

    if (changeOpen != null) {
      changeOpen(false)
    }
  }

  function handleConfirmPress() {
    const nextIds = pickIdsAtIndexes(columns, draftIndexes)

    setHeldIds(nextIds)

    if (confirmPick != null) {
      confirmPick(nextIds)
    }

    closePicker()
  }

  function handleCancelPress() {
    const settledIds = pickSettledIds(passedChosen, heldIds)

    setDraftIndexes(pickColumnIndexes(columns, settledIds))

    if (cancelPick != null) {
      cancelPick()
    }

    closePicker()
  }

  function showColumn(column: WheelColumn, place: number) {
    const draftIndex = pickIndexAt(draftIndexes, place)
    const restingIndex = clampChoicePlace(draftIndex, column.choices.length)

    function handleRestChoice(nextIndex: number) {
      setDraftIndexes(function replaceDraft(currentIndexes: readonly number[]) {
        return replaceIndexAt(currentIndexes, place, nextIndex)
      })
    }

    return (
      <WheelColumnLane
        key={column.id}
        choices={column.choices}
        onRestChoice={handleRestChoice}
        restingIndex={restingIndex}
      />
    )
  }

  const isClosed = isOpen == false

  if (isClosed) {
    return null
  }

  const panelLook = [looks.panel, style]
  const hasTitleLine = toolbarWidth < ONE_LINE_TOOLBAR

  return (
    <Entrance preset={entrance} style={panelLook}>
      {hasTitleLine && <Text style={looks.titleLine}>{words.title}</Text>}

      <View onLayout={measureToolbar} style={looks.toolbar}>
        <View style={looks.slotStart}>
          <Button
            entrance="none"
            label={words.cancel}
            onPress={handleCancelPress}
            size="sm"
            variant="outline"
          />
        </View>
        {hasTitleLine == false && (
          <Text style={looks.title}>{words.title}</Text>
        )}
        <View style={looks.slotEnd}>
          <Button
            entrance="none"
            label={words.confirm}
            onPress={handleConfirmPress}
            size="sm"
            variant="primary"
          />
        </View>
      </View>
      <View style={looks.lanes}>{columns.map(showColumn)}</View>
    </Entrance>
  )
}

function WheelColumnLane({
  choices,
  onRestChoice,
  restingIndex,
}: WheelColumnLaneProps) {
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const design = useDesign()
  const timeScale = useTimeScale()
  const choiceHeight = design.controlHeight
  const [shift] = useState(function createShift() {
    return new Animated.Value(-restingIndex * choiceHeight)
  })
  const [shownIndex, setShownIndex] = useState(restingIndex)
  const feltIndex = useRef(restingIndex)
  const laneHost = useRef<ViewInstance>(null)
  const laneRef = useRef<WheelLaneSession>({
    choiceCount: choices.length,
    choiceHeight,
    drag: {
      grantDown: 0,
      grantTravel: restingIndex * choiceHeight,
      isDragging: false,
      isTurnedByHand: false,
      moves: [],
      snap: null,
      travel: restingIndex * choiceHeight,
      turnEnd: null,
    },
    timeScale,
    onRestChoice,
    setShownIndex,
    shift,
  })
  const [pan, setPan] = useState<ReturnType<typeof PanResponder.create> | null>(
    null,
  )

  useLayoutEffect(function rememberLane() {
    laneRef.current.choiceCount = choices.length
    laneRef.current.choiceHeight = choiceHeight
    laneRef.current.timeScale = timeScale
    laneRef.current.onRestChoice = onRestChoice
    laneRef.current.setShownIndex = setShownIndex
    laneRef.current.shift = shift
  })

  useLayoutEffect(function connectLanePan() {
    function claimDrag() {
      return true
    }

    function beginDrag(event: GestureResponderEvent) {
      const laneLive = laneRef.current

      stopWaitingForTurns(laneLive)
      laneLive.drag.isDragging = true
      laneLive.drag.isTurnedByHand = true
      laneLive.drag.moves = []
      laneLive.drag.grantDown = event.nativeEvent.pageY
      laneLive.shift.stopAnimation(function rememberShift(
        currentShift: number,
      ) {
        const currentTravel = -currentShift

        laneLive.drag.travel = currentTravel
        laneLive.drag.grantTravel = currentTravel
      })
    }

    function dragLane(event: GestureResponderEvent) {
      const laneLive = laneRef.current
      const movedAt = event.nativeEvent.timestamp
      // A finger moving down reveals earlier choices.
      const pulled = laneLive.drag.grantDown - event.nativeEvent.pageY
      const nextTravel = clampWheelTravel(
        laneLive.drag.grantTravel + pulled,
        laneLive.choiceCount,
        laneLive.choiceHeight,
      )
      const nextMove = { at: movedAt, travel: nextTravel }

      laneLive.drag.moves = keepRecentMoves(
        [...laneLive.drag.moves, nextMove],
        movedAt,
      )
      laneLive.drag.travel = nextTravel
      laneLive.shift.setValue(-nextTravel)
    }

    function endDrag(event: GestureResponderEvent) {
      const laneLive = laneRef.current
      const releasedAt = event.nativeEvent.timestamp

      laneLive.drag.isDragging = false
      landLane(laneLive, readFlickSpeed(laneLive.drag.moves, releasedAt))
    }

    function keepDrag() {
      return false
    }

    setPan(
      PanResponder.create({
        onMoveShouldSetPanResponder: claimDrag,
        onPanResponderGrant: beginDrag,
        onPanResponderMove: dragLane,
        onPanResponderRelease: endDrag,
        onPanResponderTerminate: endDrag,
        onPanResponderTerminationRequest: keepDrag,
        onStartShouldSetPanResponder: claimDrag,
      }),
    )
  }, [])

  useEffect(
    function followRestingIndex() {
      const laneLive = laneRef.current
      const isFingerDown = laneLive.drag.isDragging

      if (isFingerDown) {
        return
      }

      const nextIndex = clampChoicePlace(restingIndex, choices.length)
      const nextTravel = nextIndex * choiceHeight
      const isAlreadyThere = laneLive.drag.travel == nextTravel

      if (isAlreadyThere) {
        return
      }

      stopWaitingForTurns(laneLive)
      laneLive.drag.isTurnedByHand = false
      laneLive.drag.travel = nextTravel
      rollLane(laneLive, SNAP_MILLISECONDS)
    },
    [choiceHeight, choices, restingIndex],
  )

  // The bold choice is the one that passes the middle, also while it rolls.
  useEffect(
    function showPassingChoice() {
      const listening = shift.addListener(function readPassing({ value }) {
        const laneLive = laneRef.current
        const passingIndex = pickWheelRest(
          -value,
          laneLive.choiceCount,
          laneLive.choiceHeight,
        )

        if (passingIndex != feltIndex.current) {
          feltIndex.current = passingIndex

          if (laneLive.drag.isTurnedByHand) {
            vibrate('tick')
          }
        }

        laneLive.setShownIndex(passingIndex)
      })

      return function stopShowing() {
        shift.removeListener(listening)
      }
    },
    [shift, vibrate],
  )

  function turnLane(distance: number) {
    const laneLive = laneRef.current

    if (laneLive.drag.isDragging) {
      return
    }

    laneLive.drag.isTurnedByHand = true
    laneLive.drag.travel = clampWheelTravel(
      laneLive.drag.travel + distance,
      laneLive.choiceCount,
      laneLive.choiceHeight,
    )
    rollLane(laneLive, TURN_MILLISECONDS)
    stopWaitingForTurns(laneLive)

    laneLive.drag.turnEnd = setTimeout(function landAfterTurns() {
      landLane(laneLive, 0)
    }, TURN_MILLISECONDS)
  }

  useScrollTurns(laneHost, turnLane)

  function turnWithKeys(event: KeyDownEvent) {
    const wholeLane = choices.length * choiceHeight
    const distances: Record<string, number> = {
      ArrowUp: -choiceHeight,
      ArrowDown: choiceHeight,
      Home: -wholeLane,
      End: wholeLane,
    }
    const distance = distances[event.nativeEvent.key]

    if (distance != null) {
      event.preventDefault()
      turnLane(distance)
    }
  }

  useEffect(function stopSnapWhenLaneUnmounts() {
    return function stopLaneSnap() {
      stopWaitingForTurns(laneRef.current)

      const previousSnap = laneRef.current.drag.snap
      const hasPreviousSnap = previousSnap != null

      if (hasPreviousSnap) {
        previousSnap.stop()
      }
    }
  }, [])

  function showChoice(choice: WheelChoice, place: number) {
    const distance = Math.abs(place - shownIndex)
    const choiceLook = pickChoiceLook(distance, looks)

    // The slot height is fixed, so the label cannot grow with the
    // system text size.
    return (
      <Text
        allowFontScaling={false}
        key={choice.id}
        numberOfLines={1}
        style={choiceLook}
      >
        {choice.label}
      </Text>
    )
  }

  const restingChoice = pickChoiceAt(choices, shownIndex)
  const laneLabel = pickLaneLabel(restingChoice)
  const laneLook = [looks.lane, pickLaneShare(choices, looks)]
  const lastPlace = pickLastPlace(choices.length)
  const stackMotion = {
    transform: [{ translateY: shift }],
  }
  const laneChildren = (
    <>
      <View pointerEvents="none" style={looks.restBand} />
      <Animated.View pointerEvents="none" style={[looks.stack, stackMotion]}>
        {choices.map(showChoice)}
      </Animated.View>
    </>
  )
  const isMissingLabel = laneLabel == null

  if (isMissingLabel) {
    return (
      <View
        accessibilityRole="adjustable"
        accessibilityValue={{
          max: lastPlace,
          min: 0,
          now: shownIndex,
        }}
        onKeyDown={turnWithKeys}
        ref={laneHost}
        style={laneLook}
        tabIndex={0}
        {...pickPanHandlers(pan)}
      >
        {laneChildren}
      </View>
    )
  }

  return (
    <View
      accessibilityLabel={laneLabel}
      accessibilityRole="adjustable"
      accessibilityValue={{
        max: lastPlace,
        min: 0,
        now: shownIndex,
      }}
      onKeyDown={turnWithKeys}
      ref={laneHost}
      style={laneLook}
      tabIndex={0}
      {...pickPanHandlers(pan)}
    >
      {laneChildren}
    </View>
  )
}

function describeLooks(design: Design) {
  const choiceHeight = design.controlHeight
  const centerOffset = choiceHeight * CENTER_SLOT

  const looks = StyleSheet.create({
    panel: {
      alignSelf: 'stretch',
      backgroundColor: design.background,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderWidth: 1,
      overflow: 'hidden',
      width: '100%',
    },
    toolbar: {
      alignItems: 'center',
      borderBottomColor: design.border,
      borderBottomWidth: 1,
      flexDirection: 'row',
      gap: design.actionGap,
      justifyContent: 'space-between',
      paddingHorizontal: design.buttonPaddingSmall,
      paddingVertical: design.actionGap,
    },
    slotStart: {
      alignItems: 'flex-start',
      minWidth: TOOLBAR_SLOT,
    },
    slotEnd: {
      alignItems: 'flex-end',
      minWidth: TOOLBAR_SLOT,
    },
    title: {
      color: design.foreground,
      flex: 1,
      fontSize: design.labelSize,
      fontWeight: '600',
      textAlign: 'center',
    },
    titleLine: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      paddingHorizontal: design.buttonPaddingSmall,
      paddingTop: design.buttonPaddingSmall,
      textAlign: 'center',
    },
    lanes: {
      flexDirection: 'row',
      gap: design.actionGap,
      paddingBottom: design.dialogGap,
      paddingHorizontal: design.buttonPaddingHorizontal,
      paddingTop: design.actionGap,
    },
    lane: {
      flexBasis: 0,
      flexShrink: 1,
      height: choiceHeight * VISIBLE_CHOICE_COUNT,
      overflow: 'hidden',
    },
    laneShort: {
      flexGrow: 1,
    },
    laneWide: {
      flexGrow: 2,
    },
    restBand: {
      backgroundColor: design.secondary,
      borderBottomWidth: 1,
      borderColor: design.border,
      borderTopWidth: 1,
      height: choiceHeight,
      left: 0,
      position: 'absolute',
      right: 0,
      top: centerOffset,
    },
    stack: {
      paddingTop: centerOffset,
    },
    choiceLabel: {
      fontSize: design.labelSize,
      height: choiceHeight,
      lineHeight: choiceHeight,
      paddingHorizontal: design.captionGap,
      textAlign: 'center',
    },
    choiceResting: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    choiceNear: {
      color: design.mutedForeground,
    },
    choiceFar: {
      color: design.mutedForeground,
      opacity: FAR_CHOICE_OPACITY,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

// The place a column rests on after a drag.
// travel is how far the wheel has moved toward later choices.
export function pickWheelRest(
  travel: number,
  choiceCount: number,
  choiceHeight: number,
): number {
  const hasNoChoices = choiceCount < 1

  if (hasNoChoices) {
    return 0
  }

  const isHeightFlat = choiceHeight <= 0

  if (isHeightFlat) {
    return 0
  }

  const isBeforeFirst = travel <= 0

  if (isBeforeFirst) {
    return 0
  }

  const lastPlace = pickLastPlace(choiceCount)
  const steps = Math.round(travel / choiceHeight)
  const isPastLast = steps > lastPlace

  if (isPastLast) {
    return lastPlace
  }

  return steps
}

function pickLastPlace(choiceCount: number): number {
  const hasNoChoices = choiceCount < 1

  if (hasNoChoices) {
    return 0
  }

  return choiceCount - 1
}

function clampChoicePlace(place: number, choiceCount: number): number {
  const lastPlace = pickLastPlace(choiceCount)
  const placeUpToLast = Math.min(place, lastPlace)

  return Math.max(placeUpToLast, 0)
}

function clampWheelTravel(
  travel: number,
  choiceCount: number,
  choiceHeight: number,
): number {
  const hasNoChoices = choiceCount < 1

  if (hasNoChoices) {
    return 0
  }

  const isBeforeFirst = travel < 0

  if (isBeforeFirst) {
    return 0
  }

  const lastTravel = pickLastPlace(choiceCount) * choiceHeight
  const isPastLast = travel > lastTravel

  if (isPastLast) {
    return lastTravel
  }

  return travel
}

// Rolls on for as far as the speed carries, and lands on a choice. The choice
// counts right away, so "Done" never waits for the wheel.
function landLane(laneLive: WheelLaneSession, speed: number) {
  const { choiceCount, choiceHeight, drag } = laneLive
  const restingIndex = pickWheelRest(
    drag.travel + readRollDistance(speed),
    choiceCount,
    choiceHeight,
  )
  const nextTravel = restingIndex * choiceHeight
  const distance = nextTravel - drag.travel

  drag.travel = nextTravel
  rollLane(laneLive, readRollMilliseconds(distance, speed))
  laneLive.onRestChoice(restingIndex)
}

function stopWaitingForTurns({ drag }: WheelLaneSession) {
  if (drag.turnEnd != null) {
    clearTimeout(drag.turnEnd)
    drag.turnEnd = null
  }
}

function rollLane(laneLive: WheelLaneSession, milliseconds: number) {
  const previousSnap = laneLive.drag.snap
  const hasPreviousSnap = previousSnap != null

  if (hasPreviousSnap) {
    previousSnap.stop()
  }

  // JS driver: stopAnimation reports the shift now, so the next drag
  // continues from the pixels on screen. The native driver reports later.
  const snap = Animated.timing(laneLive.shift, {
    duration: milliseconds * laneLive.timeScale,
    easing: Easing.out(Easing.cubic),
    toValue: -laneLive.drag.travel,
    useNativeDriver: false,
  })

  laneLive.drag.snap = snap
  snap.start()
}

function pickShownOpen(passedOpen: boolean | null, heldOpen: boolean): boolean {
  const isControlled = passedOpen != null

  if (isControlled) {
    return passedOpen
  }

  return heldOpen
}

function pickSettledIds(
  chosenIds: readonly string[] | null,
  heldIds: readonly string[],
): readonly string[] {
  const hasChosen = chosenIds != null

  if (hasChosen) {
    return chosenIds
  }

  return heldIds
}

function pickInitialIds(
  columns: readonly WheelColumn[],
  defaultChosenIds: readonly string[] | null,
): readonly string[] {
  const hasDefault = defaultChosenIds != null

  if (hasDefault) {
    return defaultChosenIds
  }

  return pickIdsAtIndexes(columns, pickColumnIndexes(columns, null))
}

function pickColumnIndexes(
  columns: readonly WheelColumn[],
  chosenIds: readonly string[] | null,
): readonly number[] {
  return columns.map(function pickColumnIndex(
    column: WheelColumn,
    place: number,
  ) {
    const chosenId = pickChosenId(chosenIds, place)

    return pickChoicePlace(column.choices, chosenId)
  })
}

function pickChosenId(
  chosenIds: readonly string[] | null,
  place: number,
): string | null {
  const isMissingIds = chosenIds == null

  if (isMissingIds) {
    return null
  }

  const chosenId = chosenIds[place]
  const isMissingId = chosenId == null

  if (isMissingId) {
    return null
  }

  return chosenId
}

function pickChoicePlace(
  choices: readonly WheelChoice[],
  chosenId: string | null,
): number {
  const isMissingId = chosenId == null

  if (isMissingId) {
    return 0
  }

  const foundPlace = choices.findIndex(function hasChosenId(
    choice: WheelChoice,
  ) {
    return choice.id == chosenId
  })
  const isMissingChoice = foundPlace < 0

  if (isMissingChoice) {
    return 0
  }

  return foundPlace
}

function pickIndexAt(indexes: readonly number[], place: number): number {
  const restingPlace = indexes[place]
  const isMissing = restingPlace == null

  if (isMissing) {
    return 0
  }

  return restingPlace
}

function replaceIndexAt(
  indexes: readonly number[],
  place: number,
  nextIndex: number,
): readonly number[] {
  const nextIndexes = indexes.slice()

  nextIndexes[place] = nextIndex

  return nextIndexes
}

function pickIdsAtIndexes(
  columns: readonly WheelColumn[],
  indexes: readonly number[],
): readonly string[] {
  return columns.map(function pickColumnId(column: WheelColumn, place: number) {
    const restingPlace = pickIndexAt(indexes, place)
    const choice = pickRestingChoice(column.choices, restingPlace)

    return choice.id
  })
}

function pickRestingChoice(
  choices: readonly WheelChoice[],
  place: number,
): WheelChoice {
  const restingPlace = clampChoicePlace(place, choices.length)
  const choice = choices[restingPlace]
  const isMissing = choice == null

  if (isMissing) {
    throw new Error('Wheel column has no choice at the resting place.')
  }

  return choice
}

function pickChoiceAt(
  choices: readonly WheelChoice[],
  place: number,
): WheelChoice | null {
  const choice = choices[place]
  const isMissing = choice == null

  if (isMissing) {
    return null
  }

  return choice
}

function pickLaneShare(choices: readonly WheelChoice[], looks: Looks) {
  const longestLabel = pickLongestLabel(choices)
  const isShortLane = longestLabel.length <= SHORT_LABEL_LENGTH

  if (isShortLane) {
    return looks.laneShort
  }

  return looks.laneWide
}

function pickLongestLabel(choices: readonly WheelChoice[]): string {
  return choices.reduce(function keepLongerLabel(
    longestLabel: string,
    choice: WheelChoice,
  ) {
    const isLonger = choice.label.length > longestLabel.length

    if (isLonger) {
      return choice.label
    }

    return longestLabel
  }, '')
}

function pickLaneLabel(choice: WheelChoice | null): string | null {
  const isMissing = choice == null

  if (isMissing) {
    return null
  }

  return choice.label
}

function pickChoiceLook(distance: number, looks: Looks) {
  const isResting = distance == 0

  if (isResting) {
    return [looks.choiceLabel, looks.choiceResting]
  }

  const isNear = distance == 1

  if (isNear) {
    return [looks.choiceLabel, looks.choiceNear]
  }

  return [looks.choiceLabel, looks.choiceFar]
}

function pickPanHandlers(pan: ReturnType<typeof PanResponder.create> | null) {
  const isPanMissing = pan == null

  if (isPanMissing) {
    return {}
  }

  return pan.panHandlers
}

prepareLooks(describeLooks)
