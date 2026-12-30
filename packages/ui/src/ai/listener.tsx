import {
  type ComponentRef,
  createContext,
  type RefObject,
  useContext,
  useMemo,
  useRef,
} from 'react'
import {
  type GestureResponderEvent,
  type PointerEvent,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { createMind, type Mind, moveMind, type Place } from './listener-mind'
import {
  BODY_SHARE,
  drawListener,
  EYES_CENTER,
  LISTENER_SHEET_SIDE,
  TRAIL_PARTS,
} from './listener-picture'
import { type SceneMoment, useLivingPicture } from './use-living-picture'
import {
  DRAWING_SIDES,
  type DrawingProps,
  VoiceDrawingFrame,
  type VoiceDrawingProps,
} from './voice-drawing'

export type { VoiceOrbSize } from './voice-drawing'
export type { VoiceOrbState } from './voice-orb-motion'

// Where the pointer or the finger is on the screen. Null when there is none.
type PointedPlace = RefObject<Place | null>

const PointedPlaceContext = createContext<PointedPlace>({ current: null })

// It is the same dark creature in every design. Only its thought has the color of
// the design.
const colors = {
  body: '#202024',
  line: '#ffffff',
  eye: '#e9e9ec',
  iris: '#66666c',
  pupil: '#000000',
}

const TRAIL_NUMBERS = [...Array(TRAIL_PARTS).keys()]

// It watches over all the room it is given, so make it as large as the page
// with `style` to let the eyes follow everywhere.
export function Listener({ style, ...props }: VoiceDrawingProps) {
  const pointedPlace = useRef<Place | null>(null)

  function followPointer({ nativeEvent }: PointerEvent) {
    pointedPlace.current = { x: nativeEvent.clientX, y: nativeEvent.clientY }
  }

  function followTouch({ nativeEvent }: GestureResponderEvent) {
    pointedPlace.current = { x: nativeEvent.pageX, y: nativeEvent.pageY }
  }

  function forgetPlace() {
    pointedPlace.current = null
  }

  return (
    <PointedPlaceContext value={pointedPlace}>
      <View
        onPointerLeave={forgetPlace}
        onPointerMove={followPointer}
        onTouchCancel={forgetPlace}
        onTouchEnd={forgetPlace}
        onTouchMove={followTouch}
        onTouchStart={followTouch}
        style={[styles.room, style]}
      >
        <VoiceDrawingFrame {...props} Drawing={ListenerDrawing} />
      </View>
    </PointedPlaceContext>
  )
}

function ListenerDrawing({ state, level, size, area }: DrawingProps) {
  const design = useDesign()
  const pointedPlace = useContext(PointedPlaceContext)
  const side = DRAWING_SIDES[size]

  const listenerDrawing = useMemo(
    function prepareDrawing() {
      return createDrawing({ area, pointedPlace, side })
    },
    [area, pointedPlace, side],
  )

  const picture = useLivingPicture(listenerDrawing, {
    state,
    level,
    size,
    area,
  })

  // About half a point on the screen, in the units of the sheet.
  const hairline = (LISTENER_SHEET_SIDE / side) * 0.5

  return (
    <Svg
      aria-hidden
      height="100%"
      viewBox={`0 0 ${LISTENER_SHEET_SIDE} ${LISTENER_SHEET_SIDE}`}
      width="100%"
    >
      {TRAIL_NUMBERS.map(function showTrail(number) {
        return (
          <Path
            d={picture.trail[number] ?? ''}
            fill="none"
            key={number}
            stroke={design.primaryInk}
            strokeLinecap="round"
            strokeOpacity={0.85 - number * 0.28}
            strokeWidth={hairline * 1.7}
          />
        )
      })}
      <Path d={picture.thought} fill={design.primaryInk} />
      <Path d={picture.shadow} fill="#000000" fillOpacity={0.14} />
      <Path d={picture.body} fill={colors.body} />
      <Path
        d={picture.quietRings}
        fill="none"
        stroke={colors.line}
        strokeOpacity={0.3}
        strokeWidth={hairline}
      />
      <Path
        d={picture.loudRings}
        fill="none"
        stroke={colors.line}
        strokeOpacity={0.75}
        strokeWidth={hairline * 1.3}
      />
      <Path d={picture.balls} fill={colors.eye} />
      <Path d={picture.irises} fill={colors.iris} />
      <Path
        d={picture.irisLines}
        fill="none"
        stroke={colors.eye}
        strokeOpacity={0.55}
        strokeWidth={hairline}
      />
      <Path d={picture.pupils} fill={colors.pupil} />
      <Path d={picture.shines} fill={colors.eye} />
      <Path d={picture.lids} fill={colors.body} />
      <Path
        d={picture.lidLines}
        fill="none"
        stroke={colors.line}
        strokeLinecap="round"
        strokeOpacity={0.5}
        strokeWidth={hairline * 1.1}
      />
    </Svg>
  )
}

interface DrawingSetting {
  area: RefObject<ComponentRef<typeof View> | null>
  pointedPlace: PointedPlace
  side: number
}

function createDrawing({ area, pointedPlace, side }: DrawingSetting) {
  let lookAt: Place | null = null

  // The place of the drawing changes when the page scrolls, so it is measured
  // again each time.
  function measureLook(place: Place) {
    area.current?.measureInWindow(function rememberLook(left, top) {
      const bodySide = side * BODY_SHARE

      lookAt = {
        x: (place.x - left - side * EYES_CENTER.x) / bodySide,
        y: (place.y - top - side * EYES_CENTER.y) / bodySide,
      }
    })
  }

  function moveScene(mind: Mind, moment: SceneMoment) {
    if (pointedPlace.current == null) {
      lookAt = null
    } else {
      measureLook(pointedPlace.current)
    }

    moveMind(mind, { ...moment, lookAt })
  }

  return { createScene: createMind, moveScene, drawScene: drawListener }
}

const styles = StyleSheet.create({
  room: {
    alignItems: 'center',
    justifyContent: 'center',
  },
})
