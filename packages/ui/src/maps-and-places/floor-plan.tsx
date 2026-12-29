import { useState } from 'react'
import {
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { useWords } from '../hooks/use-words'
import { PlanGround, PlanWalls, RoomLight } from './floor-plan-drawing'
import {
  type Area,
  type FloorDoor,
  type FloorItem,
  type FloorOpening,
  type FloorRoom,
  type FloorState,
  isPointInside,
  measurePlan,
  type PlacedRoom,
  placeRoom,
  readLightLevel,
  sortForReading,
} from './floor-plan-geometry'
import { PlanTables } from './floor-plan-tables'

// React Native's View types omit dir. React Native Web forwards it to the element.
declare module 'react-native' {
  interface ViewProps {
    dir?: 'ltr' | 'rtl'
  }
}

export type {
  DoorSwing,
  FloorDoor,
  FloorItem,
  FloorOpening,
  FloorPoint,
  FloorRoom,
  FloorState,
} from './floor-plan-geometry'

// How bright each room is by its id: 0 is dark, 1 is full light.
export type FloorLights = Record<string, number>

interface FloorPlanProps {
  rooms: readonly FloorRoom[]
  doors?: readonly FloorDoor[]
  windows?: readonly FloorOpening[]
  items?: readonly FloorItem[]
  value?: FloorLights
  defaultValue?: FloorLights
  onValueChange?: (lights: FloorLights) => void
  selected?: string | null
  defaultSelected?: string | null
  onSelectedChange?: (id: string | null) => void
  switchable?: boolean
  disabled?: boolean
  label?: string
  chosenLabel?: string
  busyLabel?: string
  closedLabel?: string
  formatLight?: (level: number) => string
  style?: StyleProp<ViewStyle>
}

interface PressPlaceProps {
  plan: Area
  area: Area
  chosen: boolean
  blocked: boolean
  spokenWords: string
  onPress: () => void
}

interface RoomPlaceProps extends PressPlaceProps {
  placed: PlacedRoom
  hasTables: boolean
  stateWord: string
  // Missing where a press only chooses the room.
  lightLevel: number | undefined
}

interface ItemPlaceProps extends PressPlaceProps {
  item: FloorItem
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    floorPlan: FloorPlanWords
  }
}

interface FloorPlanWords {
  floorPlan: string
  chosen: string
  busy: string
  closed: string
  light: (level: number) => string
}

const englishWords = {
  busy: 'Busy',
  closed: 'Closed',
  // Only heard, with a screen reader.
  floorPlan: 'Floor plan',
  chosen: 'Chosen',
  light: function writeLight(level: number) {
    return `light ${Math.round(level * 100)}%`
  },
}

export function FloorPlan({
  rooms,
  doors = [],
  windows = [],
  items = [],
  value,
  defaultValue = {},
  onValueChange,
  selected,
  defaultSelected = null,
  onSelectedChange,
  switchable = true,
  disabled = false,
  label,
  chosenLabel,
  busyLabel,
  closedLabel,
  formatLight,
  style,
}: FloorPlanProps) {
  const words = useWords('floorPlan', englishWords, {
    floorPlan: label,
    chosen: chosenLabel,
    busy: busyLabel,
    closed: closedLabel,
    light: formatLight,
  })
  const looks = useLooks(describeLooks)
  const [heldLights, setHeldLights] = useState(defaultValue)
  const [heldChoice, setHeldChoice] = useState(defaultSelected)
  const [levelsBeforeOff, setLevelsBeforeOff] = useState<FloorLights>({})

  const lights = value ?? heldLights
  let chosenId = heldChoice

  if (selected !== undefined) {
    chosenId = selected
  }

  const drawnRooms = rooms.filter(function hasOutline(room) {
    return room.points.length > 2
  })
  const plan = measurePlan(drawnRooms)
  const placedRooms = sortForReading(drawnRooms.map(placeRoom))
  const openings = [...doors, ...windows]

  let lampRooms: PlacedRoom[] = []

  if (switchable) {
    lampRooms = placedRooms.filter(function hasLamp(placed) {
      return placed.room.state != 'closed'
    })
  }

  function choose(id: string | null) {
    if (id == chosenId) {
      return
    }

    setHeldChoice(id)
    onSelectedChange?.(id)
  }

  function turnLight(roomId: string) {
    const level = readLightLevel(lights[roomId])
    let nextLevel = 0

    if (level == 0) {
      nextLevel = levelsBeforeOff[roomId] ?? 1
    } else {
      setLevelsBeforeOff({ ...levelsBeforeOff, [roomId]: level })
    }

    const nextLights = { ...lights, [roomId]: nextLevel }

    setHeldLights(nextLights)
    onValueChange?.(nextLights)
  }

  function chooseOrClear(id: string) {
    if (id == chosenId) {
      choose(null)

      return
    }

    choose(id)
  }

  function pickStateWord(state: FloorState | undefined) {
    switch (state) {
      case 'busy':
        return words.busy

      case 'closed':
        return words.closed

      default:
        return ''
    }
  }

  function pickChosenWord(id: string) {
    if (id == chosenId) {
      return words.chosen
    }

    return ''
  }

  function showRoom(placed: PlacedRoom) {
    const { room } = placed
    const stateWord = pickStateWord(room.state)
    let lightLevel: number | undefined
    let lightWords = ''

    // A closed room shows no lamp, so it says nothing about its light either.
    if (switchable && room.state != 'closed') {
      lightLevel = readLightLevel(lights[room.id])
    }

    if (lightLevel != null && lightLevel > 0) {
      lightWords = words.light(lightLevel)
    }

    const hasTables = items.some(function standsInRoom(item) {
      return isPointInside(room.points, item.center)
    })

    function handlePress() {
      if (switchable) {
        turnLight(room.id)
        choose(room.id)

        return
      }

      chooseOrClear(room.id)
    }

    return (
      <RoomPlace
        area={placed.nameArea}
        blocked={disabled || room.state == 'closed'}
        chosen={room.id == chosenId}
        hasTables={hasTables}
        key={room.id}
        lightLevel={lightLevel}
        onPress={handlePress}
        placed={placed}
        plan={plan}
        spokenWords={joinWords([
          room.label,
          room.description,
          stateWord,
          lightWords,
          pickChosenWord(room.id),
        ])}
        stateWord={stateWord}
      />
    )
  }

  function showItem(item: FloorItem) {
    function handlePress() {
      chooseOrClear(item.id)
    }

    return (
      <ItemPlace
        area={{
          left: item.center[0] - item.width / 2,
          top: item.center[1] - item.height / 2,
          width: item.width,
          height: item.height,
        }}
        blocked={disabled || item.state == 'closed'}
        chosen={item.id == chosenId}
        item={item}
        key={item.id}
        onPress={handlePress}
        plan={plan}
        spokenWords={joinWords([
          item.label,
          pickStateWord(item.state),
          pickChosenWord(item.id),
        ])}
      />
    )
  }

  const planShape = { aspectRatio: plan.width / plan.height }

  return (
    <View
      accessibilityLabel={words.floorPlan}
      dir="ltr"
      role="group"
      style={[
        looks.frame,
        Platform.OS != 'web' && NATIVE_DIRECTION,
        planShape,
        disabled && looks.disabled,
        style,
      ]}
    >
      <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
        <PlanGround plan={plan} rooms={drawnRooms} />

        {lampRooms.map(function showLight(placed) {
          return (
            <RoomLight
              key={placed.room.id}
              level={readLightLevel(lights[placed.room.id])}
              openings={openings}
              placed={placed}
              plan={plan}
              rooms={drawnRooms}
            />
          )
        })}

        <View style={StyleSheet.absoluteFill}>
          <PlanWalls
            doors={doors}
            lamps={lampRooms.map(function readLamp(placed) {
              return placed.lamp
            })}
            plan={plan}
            rooms={drawnRooms}
            windows={windows}
          />
        </View>

        <View style={StyleSheet.absoluteFill}>
          <PlanTables chosenId={chosenId} items={items} plan={plan} />
        </View>
      </View>

      {placedRooms.map(showRoom)}
      {items.map(showItem)}
    </View>
  )
}

function RoomPlace({
  placed,
  plan,
  area,
  chosen,
  blocked,
  hasTables,
  stateWord,
  spokenWords,
  lightLevel,
  onPress,
}: RoomPlaceProps) {
  const looks = useLooks(describeLooks)
  const { room, otherAreas, lampPlace } = placed
  const needsLampRoom = lightLevel != null && hasTables == false
  const quietWords = [room.description, stateWord].filter(Boolean).join(' · ')

  const accessibility = readRoomAccessibility(lightLevel, blocked)

  return (
    <>
      {otherAreas.map(function addPressArea(otherArea) {
        return (
          <Pressable
            accessible={false}
            aria-hidden
            disabled={blocked}
            focusable={false}
            key={`${otherArea.left} ${otherArea.top}`}
            onPress={onPress}
            style={[looks.place, describePlace(plan, otherArea)]}
            tabIndex={-1}
          />
        )
      })}

      <View
        pointerEvents="box-none"
        style={[
          looks.place,
          describePlace(plan, area),
          describeLayer(plan, area),
        ]}
      >
        <Pressable
          {...accessibility}
          accessibilityLabel={spokenWords}
          disabled={blocked}
          onPress={onPress}
          style={[looks.pressArea, hasTables && looks.pressAreaWithTables]}
        >
          <View
            style={[
              looks.name,
              needsLampRoom && lampPlace == 'above-name' && looks.nameUnderLamp,
              needsLampRoom &&
                lampPlace == 'beside-name' &&
                looks.nameBesideLamp,
              hasTables && looks.nameInCorner,
            ]}
          >
            <View style={[looks.plate, chosen && looks.chosenPlate]}>
              <Text
                maxFontSizeMultiplier={1.3}
                numberOfLines={2}
                style={[looks.label, chosen && looks.chosenLabel]}
              >
                {room.label}
              </Text>
            </View>

            {quietWords.length > 0 && (
              <Text
                maxFontSizeMultiplier={1.3}
                numberOfLines={2}
                style={looks.description}
              >
                {quietWords}
              </Text>
            )}
          </View>
        </Pressable>
      </View>
    </>
  )
}

function ItemPlace({
  item,
  plan,
  area,
  chosen,
  blocked,
  spokenWords,
  onPress,
}: ItemPlaceProps) {
  const looks = useLooks(describeLooks)

  return (
    <View
      pointerEvents="box-none"
      style={[looks.place, looks.itemPlace, describePlace(plan, area)]}
    >
      <Pressable
        accessibilityLabel={spokenWords}
        accessibilityRole="button"
        accessibilityState={{ disabled: blocked }}
        disabled={blocked}
        onPress={onPress}
        style={looks.pressArea}
      >
        <Text
          maxFontSizeMultiplier={1.2}
          numberOfLines={1}
          style={[
            looks.label,
            item.state == 'closed' && looks.closedLabel,
            chosen && looks.chosenLabel,
          ]}
        >
          {item.label}
        </Text>
      </Pressable>
    </View>
  )
}

// The drawing never mirrors: a building looks the same in every language. The
// browser takes this from dir and doesn't know the style.
const NATIVE_DIRECTION: ViewStyle = { direction: 'ltr' }
const SMALLEST_PRESS_SIDE = 44
const TOP_ROOM_LAYER = 100
const NAME_PADDING = 7

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
      zIndex: 0,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    place: {
      position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
    },
    itemPlace: {
      zIndex: TOP_ROOM_LAYER + 1,
    },
    pressArea: {
      width: '100%',
      height: '100%',
      minWidth: SMALLEST_PRESS_SIDE,
      minHeight: SMALLEST_PRESS_SIDE,
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    pressAreaWithTables: {
      alignItems: 'flex-start',
      justifyContent: 'flex-start',
      padding: 6,
    },
    name: {
      maxWidth: '100%',
      alignItems: 'center',
      gap: 1,
    },
    nameUnderLamp: {
      top: '13%',
    },
    nameBesideLamp: {
      left: '9%',
    },
    nameInCorner: {
      alignItems: 'flex-start',
    },
    plate: {
      paddingHorizontal: NAME_PADDING,
      paddingVertical: 2,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    chosenPlate: {
      backgroundColor: design.primary,
    },
    label: {
      color: design.foreground,
      fontSize: 12,
      fontWeight: '600',
      letterSpacing: -0.1,
      lineHeight: 16,
      textAlign: 'center',
    },
    chosenLabel: {
      color: design.primaryForeground,
    },
    closedLabel: {
      color: design.mutedForeground,
    },
    description: {
      paddingHorizontal: NAME_PADDING,
      color: design.foreground,
      fontSize: 11,
      fontVariant: ['tabular-nums'],
      lineHeight: 14,
      textAlign: 'center',
    },
  })

  return looks
}

function describePlace(plan: Area, area: Area): ViewStyle {
  return {
    left: `${((area.left - plan.left) / plan.width) * 100}%`,
    top: `${((area.top - plan.top) / plan.height) * 100}%`,
    width: `${(area.width / plan.width) * 100}%`,
    height: `${(area.height / plan.height) * 100}%`,
  }
}

// The press area of a small room may reach over its neighbors.
function describeLayer(plan: Area, area: Area): ViewStyle {
  const shareOfPlan = (area.width * area.height) / (plan.width * plan.height)

  return { zIndex: Math.round((1 - shareOfPlan) * TOP_ROOM_LAYER) }
}

function readRoomAccessibility(
  lightLevel: number | undefined,
  isBlocked: boolean,
) {
  if (lightLevel == null) {
    return {
      accessibilityRole: 'button' as const,
      accessibilityState: { disabled: isBlocked },
    }
  }

  return {
    accessibilityRole: 'switch' as const,
    accessibilityState: { disabled: isBlocked, checked: lightLevel > 0 },
  }
}

function joinWords(words: readonly (string | undefined)[]): string {
  return words.filter(Boolean).join(', ')
}

prepareLooks(describeLooks)
