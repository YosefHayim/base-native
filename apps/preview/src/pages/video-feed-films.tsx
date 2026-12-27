import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  View,
} from 'react-native'
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'

export type FilmName = 'sea' | 'train' | 'snow'

interface FilmProps {
  film: FilmName
  playing: boolean
}

interface MovingPictureProps {
  playing: boolean
}

interface DriftProps extends MovingPictureProps {
  children: ReactNode
  // How long one picture width takes, from right to left.
  seconds: number
  height: number
  bottom: number
}

interface DriftTileProps {
  children: ReactNode
  height: number
}

interface BobProps extends MovingPictureProps {
  children: ReactNode
}

interface FallingSnowProps extends MovingPictureProps {
  seconds: number
  radius: number
  opacity: number
}

// Stands in for a video: drawn, and it moves only while it plays.
export function Film({ film, playing }: FilmProps) {
  switch (film) {
    case 'sea':
      return <SeaFilm playing={playing} />

    case 'train':
      return <TrainFilm playing={playing} />

    case 'snow':
      return <SnowFilm playing={playing} />
  }
}

function SeaFilm({ playing }: MovingPictureProps) {
  return (
    <View style={looks.film}>
      <Backdrop>
        <Defs>
          <LinearGradient id="film-sea-sky" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor="#2c3a63" />
            <Stop offset="0.36" stopColor="#c8708a" />
            <Stop offset="0.56" stopColor="#f9c596" />
          </LinearGradient>
          <RadialGradient cx="0.5" cy="0.5" id="film-sea-glow" r="0.5">
            <Stop offset="0" stopColor="#fff0cf" stopOpacity="0.9" />
            <Stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect fill="url(#film-sea-sky)" height={640} width={360} />
        <Circle cx={196} cy={318} fill="url(#film-sea-glow)" r={170} />
        <Circle cx={196} cy={318} fill="#fff3d9" r={34} />
        <Path
          d="M0 118Q80 96 170 116T360 104V122Q250 136 160 128T0 138zM60 190Q160 174 300 192V200Q170 188 60 200z"
          fill="#f3b3a4"
          opacity={0.45}
        />
        <Rect fill="#8a5a78" height={320} width={360} y={344} />
      </Backdrop>

      <Drift bottom={0} height={300} playing={playing} seconds={26}>
        <Path d="M0 14Q45 0 90 14T180 14 270 14 360 14V300H0z" fill="#7a5078" />
        <Path
          d="M150 34h70M120 52h40M196 58h72M30 40h40"
          stroke="#ffd9ae"
          strokeLinecap="round"
          strokeOpacity={0.7}
          strokeWidth={2.4}
        />
      </Drift>

      <Bob playing={playing}>
        <Svg height={110} viewBox="0 0 120 110" width={120}>
          <Path d="M58 6V82" stroke="#2b2036" strokeWidth={3} />
          <Path d="M54 10V72H14Q40 48 54 10z" fill="#fff4e4" />
          <Path d="M62 18Q84 46 96 72H62z" fill="#f5d6bd" />
          <Path d="M8 80H112Q104 100 92 102H30Q16 98 8 80z" fill="#3a2742" />
          <Path d="M8 80H112L110 86H11z" fill="#c4685d" />
        </Svg>
      </Bob>

      <Drift bottom={0} height={226} playing={playing} seconds={15}>
        <Path
          d="M0 18Q30 2 60 18T120 18 180 18 240 18 300 18 360 18V226H0z"
          fill="#553d68"
        />
        <Path
          d="M20 46q20-9 40 0M150 62q22-9 44 0M270 44q20-9 40 0"
          fill="none"
          stroke="#e9a99a"
          strokeLinecap="round"
          strokeOpacity={0.55}
          strokeWidth={2.4}
        />
      </Drift>

      <Drift bottom={0} height={140} playing={playing} seconds={9}>
        <Path
          d="M0 20Q45 -4 90 20T180 20 270 20 360 20V140H0z"
          fill="#32284e"
        />
        <Path
          d="M40 52q24-10 48 0M210 58q24-10 48 0"
          fill="none"
          stroke="#b98aa8"
          strokeLinecap="round"
          strokeOpacity={0.5}
          strokeWidth={2.6}
        />
      </Drift>
    </View>
  )
}

function TrainFilm({ playing }: MovingPictureProps) {
  return (
    <View style={looks.film}>
      <Backdrop>
        <Defs>
          <LinearGradient id="film-train-sky" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor="#5f9dc4" />
            <Stop offset="0.6" stopColor="#dceff0" />
          </LinearGradient>
        </Defs>
        <Rect fill="url(#film-train-sky)" height={640} width={360} />
      </Backdrop>

      <Drift bottom={250} height={200} playing={playing} seconds={48}>
        <Path
          d="M0 200V120L50 60 92 110 150 30 204 104 246 70 300 126 360 120V200z"
          fill="#9dbccb"
        />
        <Path d="M150 30L176 66 160 60 148 72 134 54z" fill="#f4fafa" />
      </Drift>

      <Drift bottom={170} height={190} playing={playing} seconds={20}>
        <Path d="M0 90Q60 40 130 74T260 60 360 90V190H0z" fill="#6f9f78" />
        <Path
          d="M80 84L92 44 104 84zM98 88L112 38 126 88zM286 82L298 40 310 82z"
          fill="#477558"
        />
        <Path d="M190 66h34v22h-34zM184 68l23-18 23 18z" fill="#f3e4d0" />
        <Path d="M184 68l23-18 23 18z" fill="#b9604a" />
      </Drift>

      <Drift bottom={0} height={230} playing={playing} seconds={7}>
        <Path d="M0 40Q90 14 180 40T360 40V230H0z" fill="#3f6d4c" />
        <G fill="#f2d36d">
          <Circle cx={30} cy={70} r={5} />
          <Circle cx={96} cy={58} r={4} />
          <Circle cx={170} cy={78} r={5} />
          <Circle cx={250} cy={60} r={4} />
          <Circle cx={320} cy={74} r={5} />
        </G>
      </Drift>

      <Drift bottom={0} height={640} playing={playing} seconds={2.4}>
        <Rect fill="#2c4436" height={640} opacity={0.75} width={9} x={170} />
      </Drift>

      <Backdrop>
        <Path
          d="M0 0H360V640H0zM34 84Q34 60 58 60H302Q326 60 326 84V446Q326 470 302 470H58Q34 470 34 446z"
          fill="#4a3a35"
          fillRule="evenodd"
        />
        <Path
          d="M34 84Q34 60 58 60H302Q326 60 326 84V446Q326 470 302 470H58Q34 470 34 446z"
          fill="none"
          stroke="#7a6258"
          strokeWidth={6}
        />
        <Path d="M60 440L240 74H296L116 456z" fill="#ffffff" opacity={0.09} />
        <Path d="M0 512H360V640H0z" fill="#6b4d3f" />
        <Path d="M0 512H360V522H0z" fill="#8d6a57" />
        <Ellipse cx={92} cy={516} fill="#2f211c" opacity={0.4} rx={38} ry={7} />
        <Path d="M64 456H120L114 510Q92 518 70 510z" fill="#f1e8dc" />
        <Path
          d="M118 466q20-2 16 14t-20 14"
          fill="none"
          stroke="#f1e8dc"
          strokeWidth={6}
        />
        <Ellipse cx={92} cy={457} fill="#5a3320" rx={28} ry={5} />
      </Backdrop>
    </View>
  )
}

function SnowFilm({ playing }: MovingPictureProps) {
  return (
    <View style={looks.film}>
      <Backdrop>
        <Defs>
          <LinearGradient id="film-snow-sky" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor="#0e1734" />
            <Stop offset="0.7" stopColor="#3d5688" />
          </LinearGradient>
          <RadialGradient cx="0.5" cy="0.5" id="film-snow-lamp" r="0.5">
            <Stop offset="0" stopColor="#ffd486" stopOpacity="0.75" />
            <Stop offset="1" stopColor="#ffd486" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect fill="url(#film-snow-sky)" height={640} width={360} />
        <Path
          d="M0 360L70 250 120 320 190 210 270 330 320 280 360 330V640H0z"
          fill="#2b3f6d"
        />
        <Path d="M190 210L222 258 200 250 186 268 168 244z" fill="#dce6f7" />
        <Path d="M0 440Q110 380 220 420T360 400V640H0z" fill="#9db1d6" />
        <G fill="#1a2b4c">
          <Path d="M22 452L48 336 74 452zM290 440L318 306 346 440zM60 470L80 380 100 470z" />
        </G>
        <Circle cx={196} cy={440} fill="url(#film-snow-lamp)" r={130} />
        <Path d="M136 404H256V486H136z" fill="#5b3b30" />
        <Path
          d="M118 410L196 340 274 410 262 416 196 360 130 416z"
          fill="#e9effa"
        />
        <Path d="M130 414L196 356 262 414z" fill="#45302a" />
        <Path d="M154 424h30v26h-30zM212 424h28v62h-28z" fill="#ffd486" />
        <Path d="M169 424v26M154 437h30" stroke="#5b3b30" strokeWidth={3} />
        <Path d="M0 500Q120 462 230 488T360 480V640H0z" fill="#dfe8f7" />
        <Path d="M0 560Q150 520 360 560V640H0z" fill="#f3f7fd" />
      </Backdrop>

      <FallingSnow opacity={0.55} playing={playing} radius={1.8} seconds={16} />
      <FallingSnow opacity={0.9} playing={playing} radius={3.2} seconds={9} />
    </View>
  )
}

function Backdrop({ children }: { children: ReactNode }) {
  return (
    <View style={looks.whole}>
      <Svg
        height="100%"
        preserveAspectRatio="xMidYMax slice"
        viewBox="0 0 360 640"
        width="100%"
      >
        {children}
      </Svg>
    </View>
  )
}

// Runs again and again while it plays, and waits where it is when paused.
function useRound(playing: boolean, seconds: number) {
  const [round] = useState(function createRound() {
    return new Animated.Value(0)
  })

  useEffect(
    function runRounds() {
      if (playing == false) {
        return
      }

      let isStopped = false

      function runFrom(share: number) {
        round.setValue(share)

        Animated.timing(round, {
          toValue: 1,
          duration: (1 - share) * seconds * 1000,
          easing: Easing.linear,
          useNativeDriver: Platform.OS != 'web',
        }).start(function startNextRound({ finished }) {
          if (finished && isStopped == false) {
            runFrom(0)
          }
        })
      }

      round.stopAnimation(runFrom)

      return function waitHere() {
        isStopped = true
        round.stopAnimation()
      }
    },
    [playing, round, seconds],
  )

  return round
}

function Drift({ children, playing, seconds, height, bottom }: DriftProps) {
  const round = useRound(playing, seconds)
  const [stripWidth, setStripWidth] = useState(0)

  // In points: a phone's own animations crash on a movement in percent.
  const translateX = round.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -stripWidth / 2],
  })

  function measureStrip(event: LayoutChangeEvent) {
    setStripWidth(event.nativeEvent.layout.width)
  }

  return (
    <Animated.View
      onLayout={measureStrip}
      style={[
        looks.drift,
        { height: `${height / 6.4}%`, bottom: `${bottom / 6.4}%` },
        { transform: [{ translateX }] },
      ]}
    >
      <DriftTile height={height}>{children}</DriftTile>
      <DriftTile height={height}>{children}</DriftTile>
    </Animated.View>
  )
}

// A little wider than its place, so no line shows between two of them.
function DriftTile({ children, height }: DriftTileProps) {
  return (
    <View style={looks.driftTile}>
      <Svg
        height="100%"
        preserveAspectRatio="none"
        viewBox={`0 0 360 ${height}`}
        width="100.5%"
      >
        {children}
      </Svg>
    </View>
  )
}

function Bob({ children, playing }: BobProps) {
  const round = useRound(playing, 5)

  return (
    <Animated.View
      style={[
        looks.boat,
        {
          transform: [
            {
              translateY: round.interpolate({
                inputRange: [0, 0.25, 0.5, 0.75, 1],
                outputRange: [0, -6, 0, 5, 0],
              }),
            },
            {
              rotate: round.interpolate({
                inputRange: [0, 0.25, 0.5, 0.75, 1],
                outputRange: ['0deg', '-3deg', '0deg', '3deg', '0deg'],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  )
}

function FallingSnow({ playing, seconds, radius, opacity }: FallingSnowProps) {
  const round = useRound(playing, seconds)
  const [snowHeight, setSnowHeight] = useState(0)

  const translateY = round.interpolate({
    inputRange: [0, 1],
    outputRange: [-snowHeight / 2, 0],
  })

  function measureSnow(event: LayoutChangeEvent) {
    setSnowHeight(event.nativeEvent.layout.height)
  }

  const flakes = (
    <Svg
      height="50%"
      preserveAspectRatio="none"
      viewBox="0 0 360 640"
      width="100%"
    >
      {SNOW_PLACES.map(function drawFlake([across, down]) {
        return (
          <Circle
            cx={(across * radius) % 360}
            cy={(down * radius) % 640}
            fill="#ffffff"
            key={`${across} ${down}`}
            r={radius}
          />
        )
      })}
    </Svg>
  )

  return (
    <Animated.View
      onLayout={measureSnow}
      style={[looks.snow, { opacity, transform: [{ translateY }] }]}
    >
      {flakes}
      {flakes}
    </Animated.View>
  )
}

const SNOW_PLACES: readonly [number, number][] = Array.from(
  { length: 34 },
  function placeFlake(_flake, index) {
    return [(index * 137) % 360, (index * 251) % 640]
  },
)

const looks = StyleSheet.create({
  film: {
    flex: 1,
    overflow: 'hidden',
  },
  whole: {
    ...StyleSheet.absoluteFill,
  },
  drift: {
    position: 'absolute',
    left: 0,
    width: '200%',
    flexDirection: 'row',
  },
  driftTile: {
    width: '50%',
  },
  boat: {
    position: 'absolute',
    start: '18%',
    bottom: '31%',
    transformOrigin: 'bottom',
  },
  snow: {
    position: 'absolute',
    top: 0,
    width: '100%',
    height: '200%',
  },
})
