import { useState } from 'react'
import {
  type GestureResponderEvent,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import type { Design } from '../design/design'
import {
  prepareLooks,
  useDesign,
  useLooks,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  type BoxPoint,
  colorBead,
  createBeadAt,
  FEWEST_BEADS,
  findWidestGap,
  type Gradient,
  type GradientBead,
  layThread,
  moveBead,
  readBeadTurn,
  readPointOnThread,
  readSideways,
  readThreadPoint,
  readTurn,
  removeBead,
  TURN_STEP,
} from './gradient-picker-beads'
import { GradientDrawing } from './gradient-picker-fill'
import { useSpringyPull, useSwingingThread } from './gradient-picker-swing'
import { Bead, BeadThread, type PulledBead } from './gradient-picker-thread'
import { PickerButton, ROOM_AROUND_PLATE } from './picker-button'

export type {
  Gradient,
  GradientBead,
  GradientShape,
} from './gradient-picker-beads'
export { writeCssGradient } from './gradient-picker-beads'
export { GradientFill } from './gradient-picker-fill'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    gradientPicker: GradientPickerWords
  }
}

export interface GradientPickerWords {
  // One line under the gradient. It says what can be done next.
  canAdd: string
  canRemove: string
  letGo: string
  twoStay: string
  add: string
  // {number} is its place in the row of beads.
  bead: string
  remove: string
  turn: string
  round: string
}

export interface GradientColor {
  label: string
  // Written like #2563eb.
  value: string
}

interface GradientPickerProps {
  // What a bead can be painted with.
  colors: readonly GradientColor[]
  value?: Gradient
  defaultValue?: Gradient
  onValueChange?: (gradient: Gradient) => void
  // Width divided by height.
  ratio?: number
  disabled?: boolean
  words?: SomeWords<GradientPickerWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface HeldBead {
  id: string
  startPlace: number
  // How far the finger is beside the thread, in points.
  beside: number
  // The finger went too far, so the bead comes off when it is let go.
  isOff: boolean
}

interface ColorChoiceProps {
  color: GradientColor
  isChosen: boolean
  disabled: boolean
  onChoose: (color: string) => void
}

const englishWords = {
  canAdd: 'Press the thread to add',
  canRemove: 'Pull a bead off to remove',
  letGo: 'Let go to remove it',
  twoStay: 'Two beads have to stay',
  // Only heard, with a screen reader.
  add: 'Add a bead',
  bead: 'Bead {number}',
  remove: 'Remove',
  turn: 'Turn the gradient',
  round: 'Round, from the middle',
}

// The thread is tied to the edges of the box, and the beads keep clear of them.
const EDGE_REACH = 1
const BEAD_REACH = 0.76
// A bead that is pulled further than this from the thread comes off.
const COMES_OFF_AFTER = 52

export function GradientPicker({
  colors,
  value,
  defaultValue,
  onValueChange,
  ratio = 8 / 5,
  disabled = false,
  words: passedWords,
  style,
  entrance,
}: GradientPickerProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const words = useWords('gradientPicker', englishWords, passedWords)
  const vibrate = useVibration()

  const [gradient, setGradient] = useOwnValue(
    value,
    function createFirst() {
      return defaultValue ?? createGradient(colors)
    },
    onValueChange,
  )
  const [chosenId, setChosenId] = useState(gradient.beads[0]?.id ?? '')
  const [held, setHeld] = useState<HeldBead | null>(null)
  const [lastPulledId, setLastPulledId] = useState('')
  const [box, setBox] = useState({ width: 0, height: 0 })

  const thread = useSwingingThread(layThread(gradient, BEAD_REACH))
  const tiedThread = useSwingingThread(layThread(gradient, EDGE_REACH))
  const angle = readTurn(gradient.angle)
  const canRemove = gradient.beads.length > FEWEST_BEADS
  const chosenBead = findBead(chosenId)
  const beside = useSpringyPull(readShownPull(), held != null)

  function findBead(beadId: string) {
    return gradient.beads.find(function hasId(bead) {
      return bead.id == beadId
    })
  }

  // Two beads have to stay, so the last two only give a little.
  function readShownPull() {
    if (held == null) {
      return 0
    }

    if (canRemove) {
      return held.beside
    }

    return (held.beside * 24) / (Math.abs(held.beside) + 48)
  }

  function changeGradient(nextGradient: Gradient) {
    if (disabled) {
      return
    }

    setGradient(nextGradient)
  }

  function changeBeads(beads: readonly GradientBead[]) {
    changeGradient({ ...gradient, beads })
  }

  function rememberBox(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setBox({ width, height })
  }

  function addBeadAt(place: number) {
    const bead = createBeadAt(gradient.beads, place)

    vibrate('tick')
    changeBeads([...gradient.beads, bead])
    setChosenId(bead.id)
  }

  function addUnderFinger(event: GestureResponderEvent) {
    const { locationX, locationY } = event.nativeEvent
    const hasFinger = locationX > 0 || locationY > 0

    if (hasFinger == false || box.width == 0) {
      addBeadAt(findWidestGap(gradient.beads))
      return
    }

    const finger = { x: locationX, y: locationY }

    addBeadAt(readThreadPoint({ finger, thread, box }).place)
  }

  function chooseBead(beadId: string) {
    setChosenId(beadId)
  }

  function dragBead(beadId: string, moved: BoxPoint) {
    const bead = findBead(beadId)

    if (bead == null) {
      return
    }

    const startPlace = held?.startPlace ?? bead.place
    const startPoint = readPointOnThread(thread, startPlace)
    const finger = {
      x: startPoint.x * box.width + moved.x,
      y: startPoint.y * box.height + moved.y,
    }
    const { place, beside: nextBeside } = readThreadPoint({
      finger,
      thread,
      box,
    })
    const isOff = canRemove && Math.abs(nextBeside) > COMES_OFF_AFTER

    if (isOff != (held?.isOff ?? false)) {
      vibrate('tick')
    }

    setLastPulledId(beadId)
    setHeld({ id: beadId, startPlace, beside: nextBeside, isOff })

    if (place != bead.place) {
      changeBeads(moveBead(gradient.beads, beadId, place))
    }
  }

  function dropBead() {
    setHeld(null)

    if (held?.isOff == true) {
      takeOff(held.id)
    }
  }

  function takeOff(beadId: string) {
    const beadsLeft = removeBead(gradient.beads, beadId)

    changeBeads(beadsLeft)
    setChosenId(beadsLeft[0]?.id ?? '')
  }

  function placeBead(beadId: string, place: number) {
    changeBeads(moveBead(gradient.beads, beadId, place))
  }

  function paintChosen(color: string) {
    vibrate('tick')
    changeBeads(colorBead(gradient.beads, chosenId, color))
  }

  // From round, the first press only brings the straight thread back.
  function turn() {
    vibrate('tick')

    if (gradient.shape == 'round') {
      changeGradient({ ...gradient, shape: 'straight' })
      return
    }

    changeGradient({ ...gradient, angle: readTurn(angle + TURN_STEP) })
  }

  function changeShape() {
    vibrate('tick')

    if (gradient.shape == 'round') {
      changeGradient({ ...gradient, shape: 'straight' })
      return
    }

    changeGradient({ ...gradient, shape: 'round' })
  }

  function readLine() {
    if (held?.isOff == true) {
      return words.letGo
    }

    if (canRemove) {
      return words.canRemove
    }

    if (Math.abs(held?.beside ?? 0) > COMES_OFF_AFTER) {
      return words.twoStay
    }

    return words.canAdd
  }

  function readPulledBead(): PulledBead | null {
    if (lastPulledId == '') {
      return null
    }

    const sideways = readSideways(thread, box)

    return {
      id: held?.id ?? lastPulledId,
      shift: { x: sideways.x * beside, y: sideways.y * beside },
      isOff: held?.isOff ?? false,
    }
  }

  // While a bead hangs in the air, the gradient already shows itself without it.
  function readShownGradient() {
    if (held?.isOff == true) {
      return { ...gradient, beads: removeBead(gradient.beads, held.id) }
    }

    return gradient
  }

  const pulled = readPulledBead()

  return (
    <Entrance preset={entrance} style={[looks.picker, style]}>
      <View
        dir="ltr"
        onLayout={rememberBox}
        style={[
          { aspectRatio: ratio },
          isPhone && FROM_THE_LEFT,
          disabled && looks.disabled,
        ]}
      >
        <Pressable
          accessibilityLabel={words.add}
          accessibilityRole="button"
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={addUnderFinger}
          style={looks.plate}
        >
          <View pointerEvents="none" style={looks.plateFill}>
            <GradientDrawing thread={thread} value={readShownGradient()} />
          </View>
        </Pressable>

        <BeadThread
          beads={gradient.beads}
          box={box}
          pulled={pulled}
          thread={thread}
          tiedThread={tiedThread}
        />

        {gradient.beads.map(function showBead(bead, index) {
          const beadName = words.bead.replace('{number}', String(index + 1))
          const beadColor = colors.find(function isOnBead(color) {
            return isSameColor(color.value, bead.color)
          })

          return (
            <Bead
              bead={bead}
              disabled={disabled}
              isChosen={bead.id == chosenId}
              key={bead.id}
              label={nameBead(beadName, beadColor)}
              onChoose={chooseBead}
              onDrag={dragBead}
              onDrop={dropBead}
              onPlaceChange={placeBead}
              onRemove={takeOff}
              pulled={pulled}
              removeLabel={words.remove}
              thread={thread}
              turn={readBeadTurn(thread, ratio)}
            />
          )
        })}
      </View>

      <View accessibilityRole="radiogroup" style={looks.colors}>
        {colors.map(function showColor(color) {
          return (
            <ColorChoice
              color={color}
              disabled={disabled}
              isChosen={isSameColor(color.value, chosenBead?.color)}
              key={color.value}
              onChoose={paintChosen}
            />
          )
        })}
      </View>

      <View style={looks.footer}>
        <Text accessibilityLiveRegion="polite" style={looks.line}>
          {readLine()}
        </Text>

        <PickerButton disabled={disabled} label={words.turn} onPress={turn}>
          <View style={{ transform: [{ rotate: `${angle}deg` }] }}>
            <Icon
              color={design.foreground}
              height={20}
              name="arrow-up"
              width={20}
            />
          </View>
        </PickerButton>

        <PickerButton
          disabled={disabled}
          label={words.round}
          on={gradient.shape == 'round'}
          onPress={changeShape}
        >
          <RoundSign color={design.foreground} />
        </PickerButton>
      </View>
    </Entrance>
  )
}

function ColorChoice({
  color,
  isChosen,
  disabled,
  onChoose,
}: ColorChoiceProps) {
  const looks = useLooks(describeLooks)

  function chooseThis() {
    onChoose(color.value)
  }

  return (
    <Pressable
      accessibilityLabel={color.label}
      accessibilityRole="radio"
      accessibilityState={{ checked: isChosen, disabled }}
      aria-checked={isChosen}
      disabled={disabled}
      onPress={chooseThis}
      style={looks.colorTouch}
    >
      <View style={[looks.colorRing, isChosen && looks.chosenColorRing]}>
        <View style={[looks.color, { backgroundColor: color.value }]} />
      </View>
    </Pressable>
  )
}

interface RoundSignProps {
  color: string
}

function RoundSign({ color }: RoundSignProps) {
  return (
    <Svg height={20} viewBox="0 0 20 20" width={20}>
      <Circle
        cx={10}
        cy={10}
        fill="none"
        r={7.5}
        stroke={color}
        strokeWidth={1.5}
      />
      <Circle cx={10} cy={10} fill={color} r={2} />
    </Svg>
  )
}

function createGradient(colors: readonly GradientColor[]): Gradient {
  const [first, second] = colors

  if (first == null || second == null) {
    throw new Error('GradientPicker needs at least two colors')
  }

  return {
    shape: 'straight',
    angle: 90,
    beads: [
      { id: 'bead-1', color: first.value, place: 0 },
      { id: 'bead-2', color: second.value, place: 1 },
    ],
  }
}

// A new bead can have a color between two others, which has no name.
function nameBead(beadName: string, beadColor: GradientColor | undefined) {
  if (beadColor == null) {
    return beadName
  }

  return `${beadName}, ${beadColor.label}`
}

function isSameColor(color: string, otherColor = '') {
  return color.toLowerCase() == otherColor.toLowerCase()
}

// A gradient is a picture. It isn't mirrored where reading starts at the right.
const FROM_THE_LEFT = { direction: 'ltr' } as const
const isPhone = Platform.OS != 'web'

// Keeps white and black apart from the page, in light and dark.
const COLOR_EDGE = 'rgba(128, 128, 128, 0.3)'

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    picker: {
      width: '100%',
      maxWidth: 480,
      gap: design.dialogGap,
    },
    plate: {
      flex: 1,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    plateFill: {
      flex: 1,
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      boxShadow: 'inset 0 0 0 0.5px rgba(0, 0, 0, 0.16)',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    colors: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginHorizontal: -6,
      marginVertical: -4,
    },
    colorTouch: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 22,
    },
    colorRing: {
      padding: 3,
      borderWidth: 2,
      borderColor: design.transparent,
      borderRadius: 20,
    },
    chosenColorRing: {
      borderColor: design.primaryInk,
    },
    color: {
      width: 26,
      height: 26,
      borderRadius: 13,
      borderWidth: 1,
      borderColor: COLOR_EDGE,
    },
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginEnd: -ROOM_AROUND_PLATE,
      marginVertical: -6,
    },
    line: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
  })

  return looks
}

prepareLooks(describeLooks)
