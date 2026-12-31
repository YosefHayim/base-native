import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import {
  createFlights,
  type Flight,
  type ViewPlace,
} from './flying-picture-flights'
import { describePlace } from './flying-picture-way'

type Flights = ReturnType<typeof createFlights>

interface PictureScreen {
  view: ViewPlace | null
  isInFront: boolean
}

const FlightsOfRoom = createContext<Flights | null>(null)
const ScreenOfPictures = createContext<PictureScreen>({
  view: null,
  isInFront: true,
})

interface FlyingPictureRoomProps {
  // All the screens of the app, or the navigator that shows them.
  children: ReactNode
  // As long as your screens take to change.
  milliseconds?: number
  style?: StyleProp<ViewStyle>
}

const FLIGHT_MILLISECONDS = 420

// Put it around your screens. A picture that has the same id on two of them
// flies from one to the other when the second one comes to the front.
export function FlyingPictureRoom({
  children,
  milliseconds = FLIGHT_MILLISECONDS,
  style,
}: FlyingPictureRoomProps) {
  const timeScale = useTimeScale()
  const room = useRef<ViewInstance>(null)
  const [flight, setFlight] = useState<Flight | null>(null)
  const [flights] = useState(function openRoom() {
    return createFlights(setFlight)
  })

  useLayoutEffect(
    function enterRoom() {
      flights.setRoom(room.current)
    },
    [flights],
  )

  // With less motion, the next screen simply shows its picture.
  useLayoutEffect(
    function followMotion() {
      flights.setCanFly(timeScale > 0)
    },
    [flights, timeScale],
  )

  return (
    <View ref={room} style={[styles.room, style]}>
      <FlightsOfRoom value={flights}>{children}</FlightsOfRoom>

      {flight != null && (
        <PictureOnItsWay
          key={flight.number}
          flight={flight}
          milliseconds={milliseconds * timeScale}
          onLand={flights.land}
        />
      )}
    </View>
  )
}

interface FlyingPictureScreenProps {
  children: ReactNode
  // Whether people look at this screen. With React Navigation, that is what
  // useIsFocused says.
  inFront: boolean
  style?: StyleProp<ViewStyle>
}

// Put it around each screen, inside of whatever moves the screen.
export function FlyingPictureScreen({
  children,
  inFront,
  style,
}: FlyingPictureScreenProps) {
  const view = useRef<ViewInstance>(null)
  const screen = useMemo(
    function describeScreen() {
      return { view, isInFront: inFront }
    },
    [inFront],
  )

  return (
    <View ref={view} style={[styles.room, style]}>
      <ScreenOfPictures value={screen}>{children}</ScreenOfPictures>
    </View>
  )
}

interface FlyingPictureProps {
  // The same on both screens, such as the id of the person. Without it, the
  // picture stays where it is.
  id: string | undefined
  // The width and height of the picture.
  side: number
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function FlyingPicture({
  id,
  side,
  children,
  style,
}: FlyingPictureProps) {
  const flights = useContext(FlightsOfRoom)

  if (id != null && flights != null) {
    return (
      <PictureInRoom flights={flights} id={id} side={side} style={style}>
        {children}
      </PictureInRoom>
    )
  }

  if (style != null) {
    return <View style={style}>{children}</View>
  }

  return children
}

interface PictureInRoomProps {
  id: string
  side: number
  flights: Flights
  children: ReactNode
  style: StyleProp<ViewStyle>
}

function PictureInRoom({
  id,
  side,
  flights,
  children,
  style,
}: PictureInRoomProps) {
  const { view: screen, isInFront } = useContext(ScreenOfPictures)
  const view = useRef<ViewInstance>(null)
  const [isHidden, setIsHidden] = useState(false)
  const latest = useRef({ isInFront, drawing: children })

  useLayoutEffect(function rememberLatest() {
    const wasInFront = latest.current.isInFront

    latest.current = { isInFront, drawing: children }

    if (wasInFront != isInFront) {
      flights.noticeFront()
    }
  })

  useLayoutEffect(
    function joinRoom() {
      return flights.add({
        id,
        side,
        view,
        screen,
        setIsHidden,
        readDrawing() {
          return latest.current.drawing
        },
        readIsInFront() {
          return latest.current.isInFront
        },
      })
    },
    [flights, id, side, screen],
  )

  return (
    <View
      collapsable={false}
      ref={view}
      style={[
        styles.picture,
        { width: side, height: side },
        style,
        isHidden && styles.hidden,
      ]}
    >
      {children}
    </View>
  )
}

interface PictureOnItsWayProps {
  flight: Flight
  milliseconds: number
  onLand: (flight: Flight) => void
}

function PictureOnItsWay({
  flight,
  milliseconds,
  onLand,
}: PictureOnItsWayProps) {
  const { share, from, to, drawing, drawnSide } = flight
  const start = describePlace(from, drawnSide)
  const end = describePlace(to, drawnSide)

  useEffect(
    function takeOff() {
      Animated.timing(share, {
        toValue: 1,
        duration: milliseconds,
        easing: FLIGHT_CURVE,
        useNativeDriver: canUseNativeDriver(),
      }).start(function finish({ finished }) {
        if (finished) {
          onLand(flight)
        }
      })

      return function stopFlying() {
        share.stopAnimation()
      }
    },
    [flight, milliseconds, share, onLand],
  )

  function move(startValue: number, endValue: number) {
    return share.interpolate({
      inputRange: [0, 1],
      outputRange: [startValue, endValue],
    })
  }

  return (
    <View aria-hidden={true} style={[styles.sky, styles.measuredFromLeft]}>
      <Animated.View
        style={[
          styles.picture,
          styles.flying,
          {
            width: drawnSide,
            height: drawnSide,
            transform: [
              { translateX: move(start.translateX, end.translateX) },
              { translateY: move(start.translateY, end.translateY) },
              { scale: move(start.scale, end.scale) },
            ],
          },
        ]}
      >
        {drawing}
      </Animated.View>
    </View>
  )
}

const FLIGHT_CURVE = Easing.bezier(0.32, 0.72, 0, 1)

const styles = StyleSheet.create({
  room: {
    width: '100%',
    flex: 1,
    minHeight: 0,
  },
  picture: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  hidden: {
    opacity: 0,
  },
  sky: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  // In an app that reads from right to left, left would mean right. A browser
  // never swaps them.
  measuredFromLeft: Platform.select<ViewStyle>({
    web: {},
    default: { direction: 'ltr' },
  }),
  flying: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
})
