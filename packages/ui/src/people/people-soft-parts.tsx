import { Circle, Ellipse, G, Path } from 'react-native-svg'
import { COVER_EDGES, HAIR_EDGES } from './people-soft-edge-drawing'
import {
  APRON,
  APRON_SEAMS,
  BEARD_OUTLINES,
  BROAD_NECK,
  BROW_OUTLINES,
  CLOSED_LASHES,
  CLOSED_LIDS,
  CLOTHES_EDGES,
  CLOTHES_OUTLINES,
  EAR_HOLLOWS,
  EARS,
  EYE_WHITES,
  FOREHEAD_LINES,
  FRECKLES,
  GLASSES_ARMS,
  GLASSES_OUTLINES,
  HALF_CLOSED_LASHES,
  HALF_CLOSED_LIDS,
  HEAD_OUTLINES,
  LID_CREASES,
  LONG_LASHES,
  LOWER_LIDS,
  MOUTH_OUTLINES,
  NOSE_LIGHTS,
  NOSE_UNDERSIDES,
  NOSTRILS,
  OLD_AGE_LINES,
  PLAIN_LASHES,
  SLIM_NECK,
} from './people-soft-face'
import {
  BEARD_STRANDS,
  COVER_OUTLINES,
  HAIR_OUTLINES,
  HIJAB_BEHIND,
} from './people-soft-hair'
import { readLipStrength } from './people-soft-mouth'
import { type Paints, paintWith } from './people-soft-paints'
import type { SoftPerson } from './people-soft-person'
import { hasVisibleEars } from './people-soft-used-paints'

// On 24 points a crease or a lash is only dirt, so a small face leaves it out.
// A list needs most, and only a large portrait shows all.
export type Detail = 'few' | 'most' | 'all'

const EDGE_LIGHT = '#fff3e2'

export interface PartProps {
  person: SoftPerson
  paints: Paints
  detail: Detail
}

export function HairBehind({ person, paints }: PartProps) {
  const { back } = HAIR_OUTLINES[person.hairStyle]

  if (person.cover == 'hijab') {
    return (
      <>
        <Path d={HIJAB_BEHIND} fill={person.coverColor} />
        <Path d={HIJAB_BEHIND} fill={paintWith(paints.cover)} />
      </>
    )
  }

  if (back == null) {
    return null
  }

  return <Path d={back} fill={paintWith(paints.hairBack)} />
}

export function Neck({ person, paints }: PartProps) {
  let neck = SLIM_NECK

  if (person.hasBroadNeck) {
    neck = BROAD_NECK
  }

  return (
    <>
      <Path d={neck} fill={paintWith(paints.neck)} />
      <Path d={neck} fill={paintWith(paints.neckShade)} />
    </>
  )
}

export function Clothes({ person, paints, detail }: PartProps) {
  const outline = CLOTHES_OUTLINES[person.clothes]
  const edge = CLOTHES_EDGES[person.clothes]

  return (
    <>
      <Path d={outline} fill={person.clothesColor} />
      <Path d={outline} fill={paintWith(paints.cloth)} />

      {person.clothes == 'apron' && (
        <>
          {detail == 'all' && (
            <Path d={APRON} fill="#241a16" opacity={0.18} y={2} x={2} />
          )}
          <Path d={APRON} fill="#e3d8c6" />
          <Path d={APRON} fill={paintWith(paints.cloth)} />
          {detail == 'all' && (
            <Path
              d={APRON_SEAMS}
              fill="none"
              opacity={0.5}
              stroke="#a8977f"
              strokeDasharray="2.4 1.8"
              strokeWidth={0.7}
            />
          )}
        </>
      )}

      <Path d={edge} fill={person.clothesColor} />
      <Path d={edge} fill="#ffffff" opacity={0.14} />

      {detail == 'all' && (
        <Path
          d={outline}
          fill="none"
          stroke={paintWith(paints.clothEdge)}
          strokeWidth={1.4}
        />
      )}
    </>
  )
}

export function Skull({ person, paints, detail }: PartProps) {
  const head = HEAD_OUTLINES[person.headShape]
  const hasEars = hasVisibleEars(person)

  return (
    <>
      {hasEars && <Path d={EARS} fill={paintWith(paints.ear)} />}
      {hasEars && detail == 'all' && (
        <Path d={EAR_HOLLOWS} fill={person.skin.deep} opacity={0.45} />
      )}
      {hasEars && person.hasEarrings && (
        <>
          <Circle cx={71.8} cy={123.8} fill="#e0bf80" r={1.9} />
          <Circle cx={168.2} cy={123.8} fill="#b98f4d" r={1.9} />
        </>
      )}

      <Path d={head} fill={paintWith(paints.skin)} />
      <Path d={head} fill={paintWith(paints.skinShade)} />
      {detail == 'all' && (
        <Path
          d={head}
          fill="none"
          stroke={paintWith(paints.bounce)}
          strokeWidth={1.4}
        />
      )}

      <Ellipse
        cx={102}
        cy={76}
        fill={paintWith(paints.glow)}
        opacity={0.42}
        rx={26}
        ry={17}
      />

      <G clipPath={paintWith(paints.faceOnly)}>
        <Ellipse
          cx={91}
          cy={124}
          fill={paintWith(paints.blush)}
          opacity={0.24}
          rx={18}
          ry={15}
        />
        {detail == 'all' && (
          <Ellipse
            cx={149}
            cy={124}
            fill={paintWith(paints.blush)}
            opacity={0.2}
            rx={14}
            ry={12}
          />
        )}
      </G>

      {person.hasFreckles && (
        <Path
          d={FRECKLES}
          fill="none"
          opacity={0.32}
          stroke={person.skin.deep}
          strokeLinecap="round"
          strokeWidth={1.1}
        />
      )}

      {/* The cheekbone, and the hollow under it on the side of the room. */}
      {detail == 'all' && (
        <G clipPath={paintWith(paints.faceOnly)}>
          <Ellipse
            cx={89}
            cy={117}
            fill={paintWith(paints.glow)}
            opacity={0.16}
            rx={11}
            ry={6}
          />
          <Ellipse
            cx={88}
            cy={138}
            fill={paintWith(paints.dusk)}
            opacity={0.16}
            rx={11}
            ry={15}
          />
          <Ellipse
            cx={151}
            cy={137}
            fill={paintWith(paints.dusk)}
            opacity={0.26}
            rx={13}
            ry={16}
          />
        </G>
      )}
    </>
  )
}

export function Beard({ person, paints, detail }: PartProps) {
  if (person.beard == 'none') {
    return null
  }

  const outline = BEARD_OUTLINES[person.beard]

  if (person.beard == 'stubble') {
    return (
      <G clipPath={paintWith(paints.faceOnly)}>
        <Path d={outline} fill={paintWith(paints.stubble)} opacity={0.2} />
        <Path
          d={outline}
          fill={paintWith(paints.stubble)}
          opacity={0.12}
          stroke={paintWith(paints.stubble)}
          strokeOpacity={0.6}
          strokeWidth={5}
        />
      </G>
    )
  }

  return (
    <G>
      <Path d={outline} fill={paintWith(paints.beard)} opacity={0.97} />
      {detail != 'few' &&
        (person.beard == 'short' || person.beard == 'long') && (
          <Path
            d={BEARD_STRANDS}
            fill={person.hairColor.light}
            opacity={0.38}
          />
        )}
    </G>
  )
}

export function EyeSockets({ paints }: PartProps) {
  return (
    <>
      <Ellipse
        cx={102}
        cy={102}
        fill={paintWith(paints.dusk)}
        opacity={0.32}
        rx={16}
        ry={11}
      />
      <Ellipse
        cx={138.5}
        cy={102}
        fill={paintWith(paints.dusk)}
        opacity={0.36}
        rx={16}
        ry={11}
      />
    </>
  )
}

export function EyeWhites({ person, paints }: PartProps) {
  return (
    <Path d={EYE_WHITES[person.eyeShape]} fill={paintWith(paints.eyeWhite)} />
  )
}

export function Irises({ person, paints, detail }: PartProps) {
  let size = 4.9

  if (detail == 'few') {
    size = 6
  }

  return (
    <G clipPath={paintWith(paints.eyesOnly)}>
      <Path d={drawTwoCircles(size)} fill={person.eyeColor} />
      {detail == 'all' && (
        <Path d={drawTwoCircles(size)} fill={paintWith(paints.iris)} />
      )}
      <Path d={drawTwoCircles(2.4)} fill="#120b09" />
      <Path d={EYE_HIGHLIGHTS} fill="#ffffff" opacity={0.9} />
    </G>
  )
}

const LEFT_EYE = 101.2
const RIGHT_EYE = 138.8
const EYE_LINE = 107.4
const EYE_HIGHLIGHTS =
  'M98.2 106.2a1.3 1.3 0 1 1 2.6 0a1.3 1.3 0 1 1 -2.6 0ZM135.8 106.2a1.3 1.3 0 1 1 2.6 0a1.3 1.3 0 1 1 -2.6 0Z'

function drawTwoCircles(radius: number): string {
  return [LEFT_EYE, RIGHT_EYE]
    .map(function drawCircle(middle) {
      const start = `M${middle - radius} ${EYE_LINE}`
      const upperHalf = `a${radius} ${radius} 0 1 1 ${radius * 2} 0`
      const lowerHalf = `a${radius} ${radius} 0 1 1 ${-radius * 2} 0`

      return `${start}${upperHalf}${lowerHalf}Z`
    })
    .join('')
}

export function EyeLids({ person, detail }: PartProps) {
  let lashes = PLAIN_LASHES[person.eyeShape]

  if (person.hasMakeup) {
    lashes = LONG_LASHES[person.eyeShape]
  }

  return (
    <>
      <Path d={lashes} fill="#2a1712" />
      {detail != 'few' && (
        <Path
          d={LID_CREASES[person.eyeShape]}
          fill="none"
          opacity={0.36}
          stroke={person.skin.deep}
          strokeLinecap="round"
          strokeWidth={0.8}
        />
      )}
      {detail == 'all' && (
        <Path
          d={LOWER_LIDS}
          fill="none"
          opacity={0.26}
          stroke={person.skin.deep}
          strokeLinecap="round"
          strokeWidth={0.9}
        />
      )}
    </>
  )
}

export function ClosedEyes(props: PartProps) {
  return <Lids {...props} lashes={CLOSED_LASHES} lids={CLOSED_LIDS} />
}

export function HalfClosedEyes(props: PartProps) {
  return <Lids {...props} lashes={HALF_CLOSED_LASHES} lids={HALF_CLOSED_LIDS} />
}

interface LidsProps extends PartProps {
  lids: string
  lashes: string
}

function Lids({ person, paints, lids, lashes }: LidsProps) {
  return (
    <>
      <Path d={lids} fill={paintWith(paints.skin)} />
      <Path d={lids} fill={person.skin.shade} opacity={0.3} />
      <Path
        d={lashes}
        fill="none"
        stroke="#2a1712"
        strokeLinecap="round"
        strokeWidth={1.9}
      />
    </>
  )
}

export function Brows({ person, paints, detail }: PartProps) {
  return (
    <>
      <Path
        d={BROW_OUTLINES[person.browShape]}
        fill={person.hairColor.base}
        opacity={0.92}
      />
      {detail == 'all' && (
        <Path
          d={BROW_OUTLINES[person.browShape]}
          fill={paintWith(paints.hairSheen)}
          opacity={0.4}
        />
      )}
    </>
  )
}

export function Nose({ person, paints, detail }: PartProps) {
  const light = NOSE_LIGHTS[person.noseShape]

  return (
    <>
      <Ellipse
        cx={129}
        cy={118}
        fill={paintWith(paints.dusk)}
        opacity={0.34}
        rx={7}
        ry={16}
      />
      {detail != 'few' && (
        <Ellipse
          cx={118.6}
          cy={light.tipLine - 13}
          fill={paintWith(paints.glow)}
          opacity={0.46}
          rx={light.bridgeWidth}
          ry={light.bridgeHeight}
        />
      )}
      {detail == 'all' && (
        <Ellipse
          cx={121}
          cy={137}
          fill={paintWith(paints.dusk)}
          opacity={0.45}
          rx={13}
          ry={4.6}
        />
      )}
      <Path
        d={NOSE_UNDERSIDES[person.noseShape]}
        fill={person.skin.deep}
        opacity={0.5}
      />
      {detail == 'all' && (
        <Path
          d={NOSTRILS[person.noseShape]}
          fill={person.skin.lipDeep}
          opacity={0.55}
        />
      )}
      <Ellipse
        cx={118}
        cy={light.tipLine}
        fill={paintWith(paints.glow)}
        opacity={0.42}
        rx={light.tipWidth}
        ry={5.4}
      />
    </>
  )
}

export function AgeLines({ person, detail }: PartProps) {
  if (person.isOld == false || detail == 'few') {
    return null
  }

  return (
    <>
      <Path
        d={OLD_AGE_LINES}
        fill="none"
        opacity={0.42}
        stroke={person.skin.deep}
        strokeLinecap="round"
        strokeWidth={1.2}
      />
      {person.cover == 'none' && detail == 'all' && (
        <Path
          d={FOREHEAD_LINES}
          fill="none"
          opacity={0.2}
          stroke={person.skin.deep}
          strokeLinecap="round"
          strokeWidth={1.1}
        />
      )}
    </>
  )
}

export function Mouth({ person, paints, detail }: PartProps) {
  const mouth = MOUTH_OUTLINES[person.mouthShape]
  const lipStrength = readLipStrength(person)

  return (
    <>
      {detail == 'all' && person.beard == 'none' && (
        <Ellipse
          cx={121}
          cy={154}
          fill={paintWith(paints.dusk)}
          opacity={0.36}
          rx={11}
          ry={3.4}
        />
      )}
      <Path
        d={mouth.lowerLip}
        fill={paintWith(paints.lowerLip)}
        opacity={lipStrength}
      />
      {mouth.inside != null && <Path d={mouth.inside} fill="#5a211f" />}
      {mouth.teeth != null && <Path d={mouth.teeth} fill="#fffaf3" />}
      <Path
        d={mouth.upperLip}
        fill={paintWith(paints.upperLip)}
        opacity={lipStrength}
      />
      <Path
        d={mouth.line}
        fill="none"
        opacity={0.85}
        stroke={person.skin.lipDeep}
        strokeLinecap="round"
        strokeWidth={1.1}
      />
      {detail == 'all' && (
        <Ellipse
          cx={117}
          cy={mouth.glintLine}
          fill={paintWith(paints.glow)}
          opacity={0.36}
          rx={5}
          ry={1.3}
        />
      )}
    </>
  )
}

export function Glasses({ person, detail }: PartProps) {
  if (person.glasses == 'none') {
    return null
  }

  let frameWidth = 2.1

  if (detail == 'few') {
    frameWidth = 3
  }

  return (
    <>
      <Path
        d={GLASSES_OUTLINES[person.glasses]}
        fill="#ffffff"
        fillOpacity={0.1}
        stroke="#2c2624"
        strokeWidth={frameWidth}
      />
      <Path
        d={GLASSES_ARMS}
        fill="none"
        stroke="#2c2624"
        strokeWidth={frameWidth}
      />
      {detail == 'all' && (
        <Path
          d="M91 103C92 100.500 94.500 98.600 97.500 98M131 103C132 100.500 134.500 98.600 137.500 98"
          fill="none"
          opacity={0.75}
          stroke="#ffffff"
          strokeLinecap="round"
          strokeWidth={1.3}
        />
      )}
    </>
  )
}

interface SoftShadowProps extends PartProps {
  outline: string
}

const SHADOW_WIDTHS: Record<Detail, readonly number[]> = {
  few: [9],
  most: [4, 9, 14],
  all: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20],
}

const SHADOW_STRENGTHS: Record<Detail, number> = {
  few: 0.26,
  most: 0.14,
  all: 0.06,
}

// Phones can't blur a shape, so edges that get wider fade out instead.
function SoftShadow({ outline, person, paints, detail }: SoftShadowProps) {
  return (
    <G clipPath={paintWith(paints.faceOnly)}>
      {SHADOW_WIDTHS[detail].map(function drawEdge(width) {
        return (
          <Path
            d={outline}
            fill="none"
            key={width}
            opacity={SHADOW_STRENGTHS[detail]}
            stroke={person.skin.deep}
            strokeWidth={width}
            y={1.5}
          />
        )
      })}
    </G>
  )
}

export function HairInFront({ person, paints, detail }: PartProps) {
  const hair = HAIR_OUTLINES[person.hairStyle]

  if (hair.front == null) {
    return null
  }

  // A cap or a turban throws the shadow itself.
  const isHairUncovered = person.cover == 'none' || person.cover == 'kippah'

  return (
    <>
      {isHairUncovered && (
        <SoftShadow
          detail={detail}
          outline={hair.front}
          paints={paints}
          person={person}
        />
      )}
      <Path d={hair.front} fill={paintWith(paints.hair)} />
      {hair.sheen != null && (
        <Path d={hair.sheen} fill={paintWith(paints.hairSheen)} />
      )}
      {detail != 'few' && hair.creases != null && (
        <Path d={hair.creases} fill={person.hairColor.deep} opacity={0.5} />
      )}
      {detail == 'all' && hair.shine != null && (
        <Path d={hair.shine} fill={person.hairColor.light} opacity={0.3} />
      )}
      {detail == 'all' && (
        <Path
          d={HAIR_EDGES[person.hairStyle]}
          fill={person.hairColor.light}
          opacity={0.85}
        />
      )}
    </>
  )
}

// Lies under the hair, because only the skin shows it.
export function CoverShadow(props: PartProps) {
  const { cover } = props.person

  if (cover == 'none' || cover == 'kippah') {
    return null
  }

  const { front, top = '' } = COVER_OUTLINES[cover]

  return <SoftShadow {...props} outline={`${front}${top}`} />
}

export function Cover({ person, paints, detail }: PartProps) {
  if (person.cover == 'none') {
    return null
  }

  const cover = COVER_OUTLINES[person.cover]

  return (
    <>
      <Path d={cover.front} fill={person.coverColor} fillRule="evenodd" />
      <Path d={cover.front} fill={paintWith(paints.cover)} fillRule="evenodd" />
      {cover.top != null && (
        <>
          {detail == 'all' && (
            <Path
              d={cover.top}
              fill="none"
              opacity={0.16}
              stroke="#1f1512"
              strokeWidth={2.4}
            />
          )}
          <Path d={cover.top} fill={person.coverColor} />
          <Path d={cover.top} fill={paintWith(paints.cover)} />
        </>
      )}
      {detail != 'few' && <Path d={cover.folds} fill="#1f1512" opacity={0.2} />}
      {detail == 'all' && (
        <>
          <G x={-1} y={3}>
            <Path d={cover.folds} fill="#ffffff" opacity={0.13} />
          </G>
          <Path d={COVER_EDGES[person.cover]} fill={EDGE_LIGHT} opacity={0.3} />
        </>
      )}
    </>
  )
}
