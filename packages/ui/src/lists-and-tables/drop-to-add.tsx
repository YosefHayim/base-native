import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import { Button } from '../buttons/button'
import { isScreenReaderClick } from '../buttons/confirm-slider'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { KEEP_FINGER } from '../device/keep-finger'
import { canUseNativeDriver } from '../device/native-driver'
import { neverScrolls } from '../device/web-touches'
import { useBackButton } from '../hooks/use-back-button'
import { useOwnValue } from '../hooks/use-own-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useTellWhileLifted } from '../hooks/use-tell-while-lifted'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { focusOn } from '../navigation/menu-button-focus'
import { Text } from '../words-and-labels/text'
import { DropToAddRow, PLUS_SIZE, type PlusEdges } from './drop-to-add-row'
import {
  findGapIndex,
  findGapTop,
  findLandingIndex,
  hasVeryLongWord,
  insertItem,
  type LandingPlace,
  pickGapHeight,
  ROW_GAP,
  type RowPlace,
  stackRows,
  stepGap,
} from './drop-to-add-rules'
import { ReorderGap } from './reorder-list-row'

export interface DropToAddItem {
  id: string
  label: string
  description?: string
}

interface DropToAddPlace {
  position: number
  count: number
}

const englishWords = {
  hint: 'Drag the plus to where it belongs',
  placeHint: 'Above which row?',
  empty: 'Nothing here yet',
  // Only heard, with a screen reader.
  add: 'Add a row',
  addHere: 'Press again to add it here',
  moveUp: 'One place up',
  moveDown: 'One place down',
  notAdded: 'Nothing added',
  describePlace({ position, count }: DropToAddPlace) {
    return `Place ${position} of ${count}`
  },
  describeAdded({ position, count }: DropToAddPlace) {
    return `Added at place ${position} of ${count}`
  },
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    dropToAdd: DropToAddWords
  }
}

type OwnWords = typeof englishWords

interface DropToAddWords extends OwnWords, Pick<SharedWords, 'cancel'> {}

export interface NewItemPlace<Item> {
  index: number
  items: readonly Item[]
}

interface DropToAddProps<Item extends DropToAddItem> {
  // The rows, when the app keeps them. Without it the list keeps them.
  items?: readonly Item[]
  defaultItems?: readonly Item[]
  onItemsChange?: (items: Item[]) => void
  // An iPhone scrolls the page along with the finger. Only the app can stop it.
  onLiftedChange?: (lifted: boolean) => void
  // The new row. The list puts it where the plus was let go.
  createItem: (place: NewItemPlace<Item>) => Item
  renderItem?: (item: Item) => ReactNode
  // What a screen reader says for the whole list.
  label: string
  addLabel?: string
  hint?: string
  emptyLabel?: string
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

// By presses, the plus waits in the gap until the next press says where.
interface Carry {
  way: 'finger' | 'presses'
  gapIndex: number | null
  gapHeight: number
  rowPlaces: readonly RowPlace[]
}

interface FingerDrag {
  pageX: number
  pageY: number
  hasMoved: boolean
}

interface Landing extends LandingPlace {
  plusX: number
  plusY: number
  edges: PlusEdges
}

interface AskedRow {
  knownIds: readonly string[]
  edges: PlusEdges
}

export function DropToAdd<Item extends DropToAddItem>({
  items: passedItems,
  defaultItems = [],
  onItemsChange,
  onLiftedChange,
  createItem,
  renderItem,
  label,
  addLabel,
  hint,
  emptyLabel,
  disabled = false,
  style,
}: DropToAddProps<Item>) {
  const words = useWords('dropToAdd', englishWords, {
    add: addLabel,
    hint,
    empty: emptyLabel,
  })
  const design = useDesign()
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const timeScale = useTimeScale()
  const isRightToLeft = useRightToLeft()

  const [items, changeItems] = useOwnValue(
    passedItems,
    defaultItems,
    onItemsChange,
  )
  const [carry, setCarry] = useState<Carry | null>(null)
  const [landing, setLanding] = useState<Landing | null>(null)
  const [askedRow, setAskedRow] = useState<AskedRow | null>(null)
  const [spokenWords, setSpokenWords] = useState('')

  const [away] = useState(function createAway() {
    return new Animated.ValueXY({ x: 0, y: 0 })
  })
  const [lift] = useState(function createLift() {
    return new Animated.Value(0)
  })
  const [plusScale] = useState(function createPlusScale() {
    return new Animated.Value(1)
  })

  // Only sizes are kept. A row that moves down tells nobody its new place.
  const rowHeights = useRef(new Map<string, number>())
  const listSize = useRef({ width: 0, height: 0 })
  const footerHeight = useRef(PLUS_SIZE)
  const drag = useRef<FingerDrag | null>(null)
  const plusButton = useRef<ViewInstance>(null)

  // Switched off in the middle of a move: nothing is added any more.
  if (disabled && carry != null) {
    setCarry(null)
    setLanding(null)
  }

  const isLanding = landing != null
  const isCarried = carry != null
  const isWaiting = carry?.way == 'presses'
  const gapIndex = carry?.gapIndex ?? null
  const placeKey = items
    .map(function readId(item) {
      return item.id
    })
    .join(' ')

  useEffect(
    function liftOrLower() {
      const lifting = Animated.spring(lift, {
        toValue: Number(isCarried && timeScale > 0),
        stiffness: 420,
        damping: 24,
        mass: 0.8,
        useNativeDriver: canUseNativeDriver(),
      })

      lifting.start()
    },
    [isCarried, lift, timeScale],
  )

  function movePlus(x: number, y: number) {
    return Animated.timing(away, {
      toValue: { x, y },
      duration: LANDING_MILLISECONDS * timeScale,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: canUseNativeDriver(),
    })
  }

  function readRowPlaces(): RowPlace[] {
    const heights = items.map(function findHeight(item) {
      return rowHeights.current.get(item.id) ?? PLUS_SIZE
    })

    return stackRows(heights)
  }

  // The middle of the resting plus, from the top left corner of the list.
  function findHome() {
    const { width, height } = listSize.current
    const y = height - footerHeight.current / 2

    if (isRightToLeft) {
      return { x: PLUS_SIZE / 2, y }
    }

    return { x: width - PLUS_SIZE / 2, y }
  }

  function measureWayToGap(openCarry: Carry, index: number): number {
    const gapTop = findGapTop(openCarry.rowPlaces, index)
    const home = findHome()

    return gapTop + openCarry.gapHeight / 2 - home.y
  }

  function speakPlace(index: number) {
    setSpokenWords(
      words.describePlace({ position: index + 1, count: items.length + 1 }),
    )
  }

  function startCarry(way: Carry['way']): Carry {
    const rowPlaces = readRowPlaces()
    const nextCarry: Carry = {
      way,
      gapIndex: null,
      gapHeight: pickGapHeight(rowPlaces),
      rowPlaces,
    }

    vibrate('tick')
    setAskedRow(null)
    setCarry(nextCarry)

    return nextCarry
  }

  function openGap(openCarry: Carry, index: number | null) {
    if (openCarry.gapIndex == index) {
      return
    }

    setCarry({ ...openCarry, gapIndex: index })

    if (index != null) {
      vibrate('tick')
      speakPlace(index)
    }
  }

  function bringPlusBack() {
    drag.current = null
    setCarry(null)
    setSpokenWords(words.notAdded)
    movePlus(0, 0).start()
  }

  // The button goes away, so the keyboard needs its old place back.
  function cancel() {
    bringPlusBack()
    focusOn(plusButton.current)
  }

  // The plus sinks into the middle of the gap and only then becomes the row.
  function landAt(openCarry: Carry, index: number, plusX: number) {
    drag.current = null
    setCarry({ ...openCarry, gapIndex: index })
    setLanding({
      index,
      rowBelowId: items[index]?.id ?? null,
      plusX,
      plusY: measureWayToGap(openCarry, index),
      edges: measurePlusEdges(plusX),
    })
  }

  function measurePlusEdges(plusX: number): PlusEdges {
    const middleX = findHome().x + plusX
    const half = PLUS_SIZE / 2
    const left = Math.max(middleX - half, 0)
    const right = Math.max(listSize.current.width - middleX - half, 0)

    if (isRightToLeft) {
      return { start: right, end: left }
    }

    return { start: left, end: right }
  }

  function growNextPlus() {
    away.setValue({ x: 0, y: 0 })
    plusScale.setValue(Number(timeScale == 0))

    const growing = Animated.spring(plusScale, {
      toValue: 1,
      delay: 220 * timeScale,
      stiffness: 260,
      damping: 16,
      mass: 0.8,
      useNativeDriver: canUseNativeDriver(),
    })

    growing.start()
  }

  // It sees the rows of this moment, also when the app changed them meanwhile.
  const addLandedRow = useEffectEvent(function addLandedRow(landed: Landing) {
    const index = findLandingIndex(items, landed)
    const knownIds = items.map(function readId(item) {
      return item.id
    })
    const newItem = createItem({ index, items })
    const nextItems = insertItem(items, index, newItem)

    vibrate('success')
    setLanding(null)
    setCarry(null)
    setAskedRow({ knownIds, edges: landed.edges })
    setSpokenWords(
      words.describeAdded({ position: index + 1, count: nextItems.length }),
    )
    growNextPlus()
    changeItems(nextItems)
  })

  useEffect(
    function landPlus() {
      if (landing == null) {
        return
      }

      const sinking = Animated.timing(away, {
        toValue: { x: landing.plusX, y: landing.plusY },
        duration: LANDING_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.back(1.4)),
        useNativeDriver: canUseNativeDriver(),
      })

      sinking.start(function becomeRow({ finished }) {
        if (finished) {
          addLandedRow(landing)
        }
      })

      // The list left the screen, or the app switched it off: nothing is added.
      return function stopSinking() {
        sinking.stop()
      }
    },
    [away, landing, timeScale],
  )

  useEffect(
    function bringPlusHomeWhenOff() {
      if (disabled == false) {
        return
      }

      const goingHome = Animated.timing(away, {
        toValue: { x: 0, y: 0 },
        duration: LANDING_MILLISECONDS * timeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      goingHome.start()
    },
    [away, disabled, timeScale],
  )

  useBackButton(isWaiting && isLanding == false, bringPlusBack)
  useTellWhileLifted(carry?.way == 'finger', onLiftedChange)

  function canTakeTouch() {
    return disabled == false && isLanding == false
  }

  function takePlus(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    drag.current = { pageX, pageY, hasMoved: false }

    return KEEP_FINGER
  }

  function carryPlus(event: GestureResponderEvent) {
    if (drag.current == null || disabled) {
      return
    }

    const x = event.nativeEvent.pageX - drag.current.pageX
    const y = event.nativeEvent.pageY - drag.current.pageY
    let openCarry = carry

    if (drag.current.hasMoved == false && Math.hypot(x, y) < SMALLEST_MOVE) {
      return
    }

    if (openCarry == null || openCarry.way == 'presses') {
      openCarry = startCarry('finger')
    }

    drag.current.hasMoved = true
    away.setValue({ x, y })

    const home = findHome()
    const nextGap = findGapIndex({
      rowPlaces: openCarry.rowPlaces,
      gapHeight: openCarry.gapHeight,
      middleX: home.x + x,
      middleY: home.y + y,
      movedBy: Math.hypot(x, y),
      listWidth: listSize.current.width,
    })

    openGap(openCarry, nextGap)
  }

  function letGo(event: GestureResponderEvent) {
    if (drag.current == null) {
      return
    }

    if (drag.current.hasMoved == false) {
      drag.current = null
      pressPlus()
      return
    }

    if (carry == null || carry.gapIndex == null) {
      bringPlusBack()
      return
    }

    landAt(carry, carry.gapIndex, event.nativeEvent.pageX - drag.current.pageX)
  }

  // For a hand that cannot drag, the keyboard and a screen reader: the first
  // press opens a gap at the end, the next one adds the row there.
  function pressPlus() {
    if (canTakeTouch() == false) {
      return
    }

    if (carry == null) {
      waitInGap(startCarry('presses'), items.length)
      return
    }

    landAt(carry, carry.gapIndex ?? items.length, 0)
  }

  function waitInGap(openCarry: Carry, index: number) {
    openGap(openCarry, index)
    movePlus(0, measureWayToGap(openCarry, index)).start()
  }

  function movePlace(direction: 'up' | 'down') {
    if (canTakeTouch() == false) {
      return
    }

    if (carry == null) {
      waitInGap(startCarry('presses'), items.length)
      return
    }

    const nextGap = stepGap({
      gapIndex: carry.gapIndex ?? items.length,
      rowCount: items.length,
      direction,
    })

    waitInGap(carry, nextGap)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent

    if (key == 'Escape' && carry != null) {
      // The dialog around the list would close as well.
      event.stopPropagation()
      bringPlusBack()
      return
    }

    if (key == 'Enter' || key == ' ') {
      event.preventDefault()

      if (repeat != true) {
        pressPlus()
      }

      return
    }

    if (key == 'ArrowUp' || key == 'ArrowDown') {
      event.preventDefault()
    }

    if (key == 'ArrowUp') {
      movePlace('up')
    }

    if (key == 'ArrowDown') {
      movePlace('down')
    }
  }

  function handleAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'moveUp':
        movePlace('up')
        return

      case 'moveDown':
        movePlace('down')
        return

      default:
        pressPlus()
    }
  }

  function handleWebClick(event: GestureResponderEvent) {
    if (isScreenReaderClick(event.nativeEvent)) {
      pressPlus()
    }
  }

  function rememberListSize(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    listSize.current = { width, height }
  }

  function rememberFooterHeight(event: LayoutChangeEvent) {
    footerHeight.current = event.nativeEvent.layout.height
  }

  function forgetAskedRow() {
    setAskedRow(null)
  }

  function pickUnfolding(id: string): PlusEdges | null {
    if (askedRow == null || askedRow.knownIds.includes(id)) {
      return null
    }

    return askedRow.edges
  }

  function pickRowTouches(index: number): ViewProps | null {
    if (carry == null || carry.way != 'presses' || isLanding) {
      return null
    }

    const waitingCarry = carry

    return {
      onStartShouldSetResponder: takeTouch,
      onResponderRelease: function addAboveRow() {
        landAt(waitingCarry, index, 0)
      },
    }
  }

  function renderRow(item: Item, index: number) {
    let shift = 0

    if (carry != null && gapIndex != null && index >= gapIndex) {
      shift = carry.gapHeight + ROW_GAP
    }

    function rememberHeight(event: LayoutChangeEvent) {
      rowHeights.current.set(item.id, event.nativeEvent.layout.height)
    }

    return (
      <DropToAddRow
        key={item.id}
        onSizeChange={rememberHeight}
        onUnfolded={forgetAskedRow}
        placeKey={placeKey}
        shift={shift}
        touches={pickRowTouches(index)}
        unfoldsFrom={pickUnfolding(item.id)}
      >
        {renderItem == null && <RowWords item={item} />}
        {renderItem?.(item)}
      </DropToAddRow>
    )
  }

  let spokenHint = words.hint

  if (isWaiting) {
    spokenHint = words.addHere
  }

  const plusLook = {
    transform: [
      { translateX: away.x },
      { translateY: away.y },
      { scale: Animated.multiply(plusScale, riseWith(lift, LIFTED_SCALE)) },
    ],
  }

  return (
    <View
      onLayout={rememberListSize}
      style={[styles.outside, disabled && styles.disabled, style]}
    >
      <View aria-label={label} role="list" style={styles.rows}>
        {carry != null && gapIndex != null && (
          <ReorderGap
            height={carry.gapHeight}
            top={findGapTop(carry.rowPlaces, gapIndex)}
          />
        )}

        {carry != null && gapIndex != null && isWaiting && (
          <View
            style={[
              styles.gapWords,
              {
                top: findGapTop(carry.rowPlaces, gapIndex),
                height: carry.gapHeight,
              },
            ]}
          >
            <View style={styles.gapHint}>
              <Text style={styles.quiet}>{words.placeHint}</Text>
            </View>
            <Button
              entrance="none"
              label={words.cancel}
              onPress={cancel}
              size="sm"
              variant="outline"
            />
          </View>
        )}

        {items.length == 0 && isCarried == false && (
          <View style={styles.empty}>
            <Text style={styles.quiet}>{words.empty}</Text>
          </View>
        )}
        {items.length == 0 && isCarried && <View style={styles.emptyPlace} />}

        {items.map(renderRow)}
      </View>

      <View onLayout={rememberFooterHeight} style={styles.footer}>
        <View style={[styles.hint, isCarried && styles.unseen]}>
          <Text style={styles.quiet}>{words.hint}</Text>
        </View>

        <Animated.View style={[styles.plusPlace, plusLook]}>
          <Animated.View style={[styles.plusShadow, { opacity: lift }]} />

          <View
            accessibilityActions={[
              { name: 'activate', label: words.add },
              { name: 'moveUp', label: words.moveUp },
              { name: 'moveDown', label: words.moveDown },
            ]}
            accessibilityHint={spokenHint}
            accessibilityLabel={words.add}
            accessibilityRole="button"
            aria-disabled={disabled}
            accessible
            onAccessibilityAction={handleAction}
            onKeyDown={handleKeyDown}
            onResponderGrant={takePlus}
            onResponderMove={carryPlus}
            onResponderRelease={letGo}
            onResponderTerminate={bringPlusBack}
            onResponderTerminationRequest={keepTouch}
            onStartShouldSetResponder={canTakeTouch}
            ref={plusButton}
            style={styles.plus}
            tabIndex={0}
            {...(Platform.OS == 'web' && { onClick: handleWebClick })}
          >
            <Icon
              color={design.primaryForeground}
              height={24}
              name="plus"
              strokeWidth={2}
              width={24}
            />
          </View>
        </Animated.View>
      </View>

      <Announcement words={spokenWords} />
    </View>
  )
}

interface RowWordsProps {
  item: DropToAddItem
}

function RowWords({ item }: RowWordsProps) {
  const styles = useStyles(createStyles)

  return (
    <>
      <Text
        style={[
          styles.rowLabel,
          hasVeryLongWord(item.label) && styles.smallerLabel,
        ]}
      >
        {item.label}
      </Text>
      {item.description != null && (
        <Text style={styles.quiet}>{item.description}</Text>
      )}
    </>
  )
}

const LANDING_MILLISECONDS = 260
const LIFTED_SCALE = 1.14
// A finger never holds quite still while it presses.
const SMALLEST_MOVE = 6

function riseWith(lift: Animated.Value, highest: number) {
  return lift.interpolate({ inputRange: [0, 1], outputRange: [1, highest] })
}

function takeTouch() {
  return true
}

function keepTouch() {
  return false
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
      gap: ROW_GAP,
      userSelect: 'none',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    rows: {
      gap: ROW_GAP,
    },
    empty: {
      minHeight: EMPTY_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 12,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    emptyPlace: {
      height: EMPTY_HEIGHT,
    },
    // Always as high as the plus, because the gap at the end opens over it.
    footer: {
      zIndex: 1,
      minHeight: PLUS_SIZE + 4,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      pointerEvents: 'box-none',
    },
    hint: {
      flex: 1,
      minWidth: 0,
      paddingStart: WORDS_EDGE,
      pointerEvents: 'none',
    },
    // Beside the plus, which waits at the end of the gap.
    gapWords: {
      position: 'absolute',
      start: 0,
      end: 0,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingStart: WORDS_EDGE,
      // The plus is a little larger while it waits there.
      paddingEnd: PLUS_SIZE + 14,
    },
    gapHint: {
      flex: 1,
      minWidth: 0,
    },
    unseen: {
      opacity: 0,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    plusPlace: {
      width: PLUS_SIZE,
      height: PLUS_SIZE,
    },
    plusShadow: {
      ...StyleSheet.absoluteFill,
      borderRadius: PLUS_SIZE / 2,
      boxShadow: design.dialogShadow,
    },
    plus: {
      width: PLUS_SIZE,
      height: PLUS_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: PLUS_SIZE / 2,
      cursor: 'pointer',
      backgroundColor: design.primary,
      ...neverScrolls,
    },
    rowLabel: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '500',
      lineHeight: 22,
    },
    // On a narrow phone its last letter would stand alone on a second line.
    smallerLabel: {
      fontSize: design.labelSize - 1,
    },
  })

  return styles
}

const EMPTY_HEIGHT = 56
// The padding of a row and its line, so all words start at one edge.
const WORDS_EDGE = 17

prepareStyles(createStyles)
