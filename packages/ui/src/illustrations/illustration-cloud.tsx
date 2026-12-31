import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import {
  CABLE,
  CABLE_SHINE,
  CLOUD,
  LAMP,
  LAMP_LIGHT,
  PLUG,
  PLUG_LINE,
  PRONGS,
  SHADOW,
  SOCKET_DIP,
  SOCKET_HOLES,
  SOCKET_PLATE,
  SOCKET_RIM,
  SOCKET_SIDE,
  SOCKET_TOP,
} from './illustration-cloud-outlines'
import { Glow, GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
  readRelease,
  readShare,
  readSoftShare,
  readSwing,
} from './illustration-motion'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const CABLE_TOP = { x: 119, y: 84 }
const CABLE_END = { x: 119, y: 120 }

const REACH = -21
const LETS_GO_AT = 3.6

function readCableTurn(seconds: number) {
  if (seconds < LETS_GO_AT) {
    const windUp = { start: 1.2, end: 2.6, size: 14, swings: 0.5 }
    const reach = readSoftShare(seconds, { start: 1.9, end: 3.1 })

    return readSwing(seconds, windUp) + REACH * reach
  }

  const release = { start: LETS_GO_AT, end: 7.6, size: REACH, swings: 3 }

  return readRelease(seconds, release)
}

function readHitTurn(seconds: number) {
  return readSwing(seconds, { start: 0, end: 1.1, size: 40, swings: 1.5 })
}

const floatingCloud: Moves = {
  moveY(seconds) {
    return 2 * Math.sin((seconds / 4) * 2 * Math.PI)
  },
}

const reachingCable: Moves = { turn: readCableTurn }
const hitCable: Moves = { turn: readHitTurn }

// The heavy plug comes a moment after its cable.
const laggingPlug: Moves = {
  turn(seconds) {
    return readCableTurn(seconds - 0.12) - readCableTurn(seconds)
  },
}

const hitPlug: Moves = {
  turn(seconds) {
    const lag = readHitTurn(seconds - 0.08) - readHitTurn(seconds)

    return 0.6 * lag
  },
}

const nudgedCloud: Moves = {
  moveX(seconds) {
    return readSwing(seconds, { start: 0, end: 1.1, size: -3, swings: 1.5 })
  },
}

// It tries twice and gives up.
const tryingLamp: Moves = {
  fade(seconds) {
    const firstTry = readShare(seconds, { start: 0.3, end: 0.55 })
    const secondTry = readShare(seconds, { start: 0.6, end: 1.1 })
    const firstFlash = Math.sin(firstTry * Math.PI)
    const secondFlash = Math.sin(secondTry * Math.PI)

    return 0.6 * firstFlash + secondFlash
  },
}

function CloudPicture({ accent, accentInk, isDetailed }: SceneProps) {
  const design = useDesign()

  return (
    <>
      <Drawing>
        <Glow radiusX={52} radiusY={7} strength={0.12} x={112} y={200} />
        <GroundShadow path={SHADOW} />
        <Socket />
      </Drawing>

      <Moving answer={tryingLamp}>
        <LampLight />
      </Moving>

      <Moving answer={nudgedCloud} story={floatingCloud}>
        <Moving answer={hitCable} pivot={CABLE_TOP} story={reachingCable}>
          <Drawing>
            <Path d={CABLE} fill="none" stroke={design.ring} strokeWidth={5} />
            <Path
              d={CABLE_SHINE}
              fill="none"
              stroke={LIGHT}
              strokeOpacity={0.5}
              strokeWidth={1.4}
            />
          </Drawing>

          <Moving answer={hitPlug} pivot={CABLE_END} story={laggingPlug}>
            <Drawing>
              <Surface
                color={design.ring}
                direction="across"
                light={[0.5, 0, -0.2]}
                path={PRONGS}
              />
              <Surface
                color={accent}
                direction="across"
                light={[0.1, 0.4, 0.12, 0, -0.12]}
                path={PLUG}
              />
              {isDetailed && (
                <Path
                  d={PLUG_LINE}
                  stroke={accentInk}
                  strokeLinecap="round"
                  strokeOpacity={0.4}
                  strokeWidth={1.8}
                />
              )}
            </Drawing>
          </Moving>
        </Moving>

        <Drawing clip={CLOUD}>
          <Surface color={design.border} path={CLOUD} />
          <Puff radius={27} x={149} y={50} />
          <Puff radius={35} x={108} y={52} />
          <Puff radius={22} x={177} y={72} />
          <Puff radius={21} x={74} y={73} />
          <Puff radius={31} x={138} y={76} />
          <Surface
            direction="down"
            light={[0.6, 0.5, 0.3, 0.12, 0]}
            path={CLOUD}
          />
        </Drawing>
      </Moving>
    </>
  )
}

interface PuffProps {
  x: number
  y: number
  radius: number
}

// A ball of cloud that throws a soft shade on the ones behind it.
function Puff({ x, y, radius }: PuffProps) {
  const design = useDesign()
  const shadeRadius = radius + 14
  const arc = `A${radius} ${radius} 0 1 1`
  const circle = `M${x - radius} ${y}${arc} ${x + radius} ${y}${arc} ${x - radius} ${y}Z`

  return (
    <>
      <Glow
        hollow={(radius - 0.5) / shadeRadius}
        radiusX={shadeRadius}
        strength={0.17}
        x={x}
        y={y}
      />
      <Surface
        color={design.border}
        direction="round"
        light={[0.5, 0.2, 0]}
        path={circle}
      />
    </>
  )
}

function Socket() {
  const design = useDesign()

  return (
    <>
      <Surface
        color={design.border}
        direction="across"
        light={[0.02, 0.36, 0.42, 0.46, 0.4, 0.26, 0.04, -0.14, -0.22]}
        path={SOCKET_SIDE}
      />
      <Surface color={design.border} light={[0.7, 0.1]} path={SOCKET_RIM} />
      <Surface color={design.border} light={[0.5, 0.08]} path={SOCKET_TOP} />
      <Path d={SOCKET_DIP} fill={SHADE} fillOpacity={0.14} />
      <Surface color={design.border} light={[0.1, 0.4]} path={SOCKET_PLATE} />
      <Path d={SOCKET_HOLES} fill={SHADE} fillOpacity={0.72} />
      <Surface color={design.viewerControl} light={[0.2, 0]} path={LAMP} />
    </>
  )
}

function LampLight() {
  return (
    <Drawing>
      <Glow
        color={LIGHT}
        radiusX={13}
        radiusY={9}
        strength={0.7}
        x={175}
        y={180}
      />
      <Path
        d={LAMP_LIGHT}
        stroke={LIGHT}
        strokeLinecap="round"
        strokeWidth={2.6}
      />
    </Drawing>
  )
}

// A plug hangs from a cloud. It swings toward its socket and doesn't get there.
export const cloudScene: IllustrationScene = {
  roundSeconds: 8,
  storyMoves: [floatingCloud, reachingCable, laggingPlug],
  answerMoves: [nudgedCloud, hitCable, hitPlug, tryingLamp],
  Picture: CloudPicture,
}
