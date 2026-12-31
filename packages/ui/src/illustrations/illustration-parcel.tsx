import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import { GroundShadow, Surface } from './illustration-light'
import type { Moves } from './illustration-motion'
import {
  bumpedParcel,
  drivingVan,
  duckingBody,
  fadingParcelShade,
  leaningBody,
  stutteringVan,
  thrownParcel,
  wobblingParcel,
} from './illustration-parcel-moves'
import {
  BUMPER,
  CREASE,
  DOOR,
  FAR_WHEEL,
  HOOD,
  HUB_CAPS,
  HUBS,
  LAMPS,
  NOSE,
  PARCEL_CORNERS,
  PARCEL_FRONT,
  PARCEL_LABEL,
  PARCEL_SHADE,
  PARCEL_SIDE,
  PARCEL_TAPE,
  PARCEL_TOP,
  ROOF_AND_FRONT,
  SHADOW,
  SIDE,
  SIDE_WINDOW,
  TIRE_WALLS,
  TIRES,
  UNDERSIDE,
  WHEEL_ARCHES,
  WINDSHIELD,
} from './illustration-parcel-outlines'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const VAN_FOOT = { x: 140, y: 174 }
const PARCEL_FOOT = { x: 118, y: 106 }
const STANDS_STILL: Moves = {}

function pickAnswer(isRefused: boolean) {
  if (isRefused) {
    return {
      van: stutteringVan,
      body: STANDS_STILL,
      parcel: wobblingParcel,
      parcelShade: STANDS_STILL,
    }
  }

  return {
    van: STANDS_STILL,
    body: duckingBody,
    parcel: thrownParcel,
    parcelShade: fadingParcelShade,
  }
}

function ParcelPicture({
  accent,
  accentInk,
  isDetailed,
  isRefused,
}: SceneProps) {
  const answer = pickAnswer(isRefused)

  return (
    <Moving answer={answer.van} story={drivingVan}>
      <Drawing>
        <GroundShadow path={SHADOW} />
        <Undercarriage />
      </Drawing>

      <Moving answer={answer.body} pivot={VAN_FOOT} story={leaningBody}>
        <Drawing>
          <Front />
          <Side isDetailed={isDetailed} />
        </Drawing>

        <Moving answer={answer.parcelShade}>
          <Drawing>
            <Path d={PARCEL_SHADE} fill={SHADE} fillOpacity={0.2} />
          </Drawing>
        </Moving>

        <Moving answer={answer.parcel} pivot={PARCEL_FOOT} story={bumpedParcel}>
          <Parcel
            accent={accent}
            accentInk={accentInk}
            isDetailed={isDetailed}
          />
        </Moving>
      </Moving>

      <Wheels isDetailed={isDetailed} />
    </Moving>
  )
}

function Undercarriage() {
  const design = useDesign()

  return (
    <>
      <Path d={UNDERSIDE} fill={SHADE} fillOpacity={0.55} />
      <Surface
        color={design.switchTrack}
        light={[-0.6, -0.7]}
        path={FAR_WHEEL}
      />
    </>
  )
}

function Front() {
  const design = useDesign()

  return (
    <>
      <Surface
        color={design.border}
        light={[0.7, 0.62, 0.2, -0.2]}
        path={ROOF_AND_FRONT}
      />
      <Surface
        color={design.viewerControl}
        light={[0.42, 0.1, 0.02]}
        path={WINDSHIELD}
      />
      <Surface color={design.border} light={[0.5, 0.3]} path={HOOD} />
      <Surface color={design.border} light={[-0.06, -0.24]} path={NOSE} />
      <Surface color={design.accent} light={[0.95, 0.6]} path={LAMPS} />
      <Surface color={design.switchTrack} light={[0.1, -0.2]} path={BUMPER} />
    </>
  )
}

interface FinePartProps {
  isDetailed: boolean
}

function Side({ isDetailed }: FinePartProps) {
  const design = useDesign()

  return (
    <>
      <Surface color={design.border} light={[0.62, 0.34, 0.06]} path={SIDE} />
      <Path d={SIDE} fill="none" stroke={LIGHT} strokeOpacity={0.45} />
      <Surface
        color={design.viewerControl}
        light={[0.4, 0.08]}
        path={SIDE_WINDOW}
      />

      {isDetailed && (
        <>
          <Path {...SEAM} d={DOOR} strokeOpacity={0.2} />
          <Path {...SEAM} d={CREASE} strokeOpacity={0.1} />
        </>
      )}

      <Surface
        color={design.viewerControl}
        light={[0.1, 0]}
        path={WHEEL_ARCHES}
      />
    </>
  )
}

function Wheels({ isDetailed }: FinePartProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface
        color={design.viewerControl}
        light={[0.1, 0]}
        path={TIRE_WALLS}
      />
      <Surface color={design.viewerControl} light={[0.34, 0.14]} path={TIRES} />
      <Surface color={design.switchTrack} light={[0.6, 0.1]} path={HUBS} />

      {isDetailed && <Path d={HUB_CAPS} fill={SHADE} fillOpacity={0.3} />}
    </Drawing>
  )
}

interface ParcelProps {
  accent: string
  accentInk: string
  isDetailed: boolean
}

function Parcel({ accent, accentInk, isDetailed }: ParcelProps) {
  return (
    <Drawing>
      <Surface color={accent} light={[0.32, 0.1]} path={PARCEL_FRONT} />
      <Surface color={accent} light={[0.06, -0.14]} path={PARCEL_SIDE} />
      <Surface color={accent} light={[0.44, 0.24]} path={PARCEL_TOP} />
      <Path d={PARCEL_TAPE} fill={accentInk} fillOpacity={0.32} />

      {isDetailed && (
        <Path d={PARCEL_LABEL} fill={accentInk} fillOpacity={0.7} />
      )}

      <Path d={PARCEL_CORNERS} fill="none" stroke={LIGHT} strokeOpacity={0.4} />
    </Drawing>
  )
}

const SEAM = {
  fill: 'none',
  stroke: SHADE,
  strokeLinecap: 'round',
  strokeWidth: 1.2,
} as const

// A van with one parcel on its roof. It drives off and comes round again.
export const parcelScene: IllustrationScene = {
  roundSeconds: 8,
  storyMoves: [drivingVan, leaningBody, bumpedParcel],
  answerMoves: [
    STANDS_STILL,
    thrownParcel,
    fadingParcelShade,
    duckingBody,
    stutteringVan,
    wobblingParcel,
  ],
  Picture: ParcelPicture,
}
