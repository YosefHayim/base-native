import { useId } from 'react'
import {
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg'

import {
  AGE_LINES,
  BROWS,
  CLOSED_LID_LINES,
  EAR,
  EAR_LINES,
  type EyeShape,
  FACE_WASHES,
  FAR_EYE,
  FRECKLES,
  HATCHES,
  LASHES,
  LIGHTS,
  MOUTHS,
  NEAR_EYE,
  NECK,
  NECK_LINES,
  NECK_SHADE,
  NOSES,
  readFaceShade,
  readHead,
  readJawLines,
  SOCKET_WASHES,
} from './face-shapes'
import {
  FLYAWAYS,
  HAIRLINES,
  KNOT_WISPS,
  readBeard,
  readHair,
} from './hair-shapes'
import { CLOTH_TONES, EYE_WHITE, HAIR_TONES, SKIN_TONES } from './palettes'
import {
  type Detail,
  drawCircle,
  drawPenLine,
  drawPenLines,
  drawShape,
  type PenLine,
} from './pen'
import type { Person } from './people'
import { GLASSES, readClothes, readHeadwear } from './worn-shapes'

export interface PartProps {
  person: Person
  detail: Detail
  // How thick the pen is, so a small picture keeps its lines. Under 1 the
  // picture is large, and the finest lights in the eyes and lips are drawn too.
  boldness: number
}

const FRAME_COLOR = '#1c1b1b'

export function BehindHead({ person, detail }: PartProps) {
  const hair = readHair(person.hair)
  const tones = HAIR_TONES[person.hairColor]

  // The dark inside of the scarf, around the face.
  if (person.headwear == 'hijab') {
    const cloth = CLOTH_TONES[person.headwearColor]

    return <Path d={INSIDE_OF_SCARF} fill={cloth.dark} />
  }

  if (hair.behind == '') {
    return null
  }

  return (
    <>
      <Path d={hair.behind} fill={tones.base} />
      <Path d={hair.behind} fill={tones.dark} fillOpacity={0.38} />
      {detail == 3 && person.hair != 'curls' && (
        <Path
          d={hair.behind}
          fill="none"
          stroke={tones.dark}
          strokeOpacity={0.7}
          strokeWidth={1}
        />
      )}
    </>
  )
}

export function Body({ person, detail, boldness }: PartProps) {
  const skin = SKIN_TONES[person.skin]
  const clothes = readClothes(person.clothes)
  const cloth = CLOTH_TONES[person.clothesColor]
  const trim = CLOTH_TONES[person.trimColor]

  if (person.headwear == 'hijab') {
    return null
  }

  let build = ''

  // A broader neck and broader shoulders under a strong jaw.
  if (person.hasFullLips == false) {
    build = 'translate(-14.6 -4) scale(1.13 1.02)'
  }

  return (
    <G transform={build}>
      <Path d={neckShape} fill={skin.base} />
      <Path d={neckShade} fill={skin.shade} fillOpacity={0.85} />
      <Path d={drawPenLines(NECK_LINES, detail, boldness)} fill={skin.ink} />
      <Path d={clothes.mass} fill={cloth.base} />
      <Path d={clothes.shade} fill={cloth.dark} fillOpacity={0.3} />
      {clothes.trim != '' && <Path d={clothes.trim} fill={trim.base} />}
      <Path
        d={drawPenLines(clothes.lines, detail, boldness)}
        fill={readClothInk(cloth.dark)}
      />
    </G>
  )
}

function readClothInk(darkCloth: string): string {
  if (darkCloth == CLOTH_TONES.paper.dark) {
    return '#3a3734'
  }

  return darkCloth
}

export function Head({ person, detail, boldness }: PartProps) {
  const lightId = useSafeId()
  const cheekId = useSafeId()
  const shadeId = useSafeId()
  const skin = SKIN_TONES[person.skin]
  const hasEar = person.headwear != 'hijab' && person.hair != 'long'
  const head = drawShape(readHead(person.jaw))

  return (
    <>
      <Defs>
        <LinearGradient id={lightId} x1="0" x2="1" y1="0.1" y2="0.45">
          <Stop offset="0" stopColor={skin.light} />
          <Stop offset="0.75" stopColor={skin.base} />
        </LinearGradient>
        <LinearGradient id={shadeId} x1="0" x2="1" y1="0.4" y2="0.5">
          <Stop offset="0.1" stopColor={skin.shade} stopOpacity={0.2} />
          <Stop offset="0.9" stopColor={skin.shade} stopOpacity={0.8} />
        </LinearGradient>
        <RadialGradient id={cheekId}>
          <Stop offset="0" stopColor={skin.lips} stopOpacity={0.32} />
          <Stop offset="1" stopColor={skin.lips} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {hasEar && (
        <>
          <Path d={earShape} fill={skin.base} />
          <Path d={earShape} fill={skin.shade} fillOpacity={0.35} />
          <Path d={drawPenLines(EAR_LINES, detail, boldness)} fill={skin.ink} />
        </>
      )}
      <Path d={head} fill={`url(#${lightId})`} />
      <Path
        d={drawShape(readFaceShade(person.jaw))}
        fill={`url(#${shadeId})`}
      />
      {detail > 1 && (
        <Path d={faceWashes} fill={skin.shade} fillOpacity={0.42} />
      )}
      {detail > 1 && (
        <>
          <Ellipse cx={73} cy={108} fill={`url(#${cheekId})`} rx={13} ry={11} />
          <Ellipse
            cx={114}
            cy={109}
            fill={`url(#${cheekId})`}
            rx={16}
            ry={12}
          />
        </>
      )}
      {detail == 3 && (
        <Path
          d={drawPenLines(HATCHES, detail, boldness)}
          fill={skin.ink}
          fillOpacity={0.24}
        />
      )}
      {detail == 3 && (
        <Path
          d={drawPenLines(LIGHTS, detail)}
          fill={skin.light}
          fillOpacity={0.8}
        />
      )}
      {person.hasFreckles && detail == 3 && (
        <Path d={freckles} fill={skin.shade} fillOpacity={0.75} />
      )}
    </>
  )
}

export function Beard({ person, detail, boldness }: PartProps) {
  const growthId = useSafeId()

  if (person.beard == null) {
    return null
  }

  const beard = readBeard(person.beard)
  const tones = HAIR_TONES[person.hairColor]
  const isGrey = person.hairColor == 'grey' || person.hairColor == 'white'
  let color: string = tones.base
  let strength = 1
  let strandStrength = 0.75

  // Skin shows through a short beard. A dark one is mixed from the dark tone,
  // because the softer one would turn green on warm skin.
  if (person.beard == 'short') {
    strength = 0.62
    strandStrength = 0.4
  }

  if (person.beard == 'short' && isGrey == false) {
    color = SKIN_TONES[person.skin].ink
    strength = 0.36
    strandStrength = 0.6
  }

  let growth = color

  // It starts thin on the cheeks and is full at the chin.
  if (person.beard == 'short') {
    growth = `url(#${growthId})`
  }

  return (
    <>
      <Defs>
        <LinearGradient id={growthId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0.12" stopColor={color} stopOpacity={0.05} />
          <Stop offset="0.5" stopColor={color} stopOpacity={strength} />
          <Stop offset="1" stopColor={color} stopOpacity={strength} />
        </LinearGradient>
      </Defs>
      <Path d={beard.mass} fill={growth} />
      <Path
        d={drawPenLines(beard.strands, detail, boldness)}
        fill={tones.dark}
        fillOpacity={strandStrength}
      />
    </>
  )
}

export function Mouth({ person, detail, boldness }: PartProps) {
  const skin = SKIN_TONES[person.skin]
  const mouth = MOUTHS[person.mouth]

  if (mouth == null) {
    return null
  }

  let lipStrength = 0.5

  if (person.hasFullLips) {
    lipStrength = 0.9
  }

  return (
    <>
      {person.beard != null && (
        <Path
          d={`${drawShape(mouth.upperLip)}${drawShape(mouth.lowerLip)}`}
          fill={skin.base}
        />
      )}
      <Path
        d={drawShape(mouth.upperLip)}
        fill={skin.lips}
        fillOpacity={lipStrength}
      />
      <Path
        d={drawShape(mouth.lowerLip)}
        fill={skin.lips}
        fillOpacity={lipStrength * 0.72}
      />
      {mouth.teeth != null && (
        <Path d={drawShape(mouth.teeth)} fill={EYE_WHITE} />
      )}
      {mouth.teeth == null && boldness < 1 && (
        <Path d={LIP_LIGHT} fill={skin.light} fillOpacity={0.5} />
      )}
      <Path d={drawPenLines(mouth.lines, detail, boldness)} fill={skin.ink} />
    </>
  )
}

export function Features({ person, detail, boldness }: PartProps) {
  const skin = SKIN_TONES[person.skin]
  const faceLines: PenLine[] = [
    ...readJawLines(person.jaw),
    ...(NOSES[person.nose] ?? []),
  ]
  let browColor = HAIR_TONES[person.hairColor].dark

  if (person.hasAgeLines) {
    browColor = HAIR_TONES.grey.dark
  }

  return (
    <>
      <Path d={drawPenLines(faceLines, detail, boldness)} fill={skin.ink} />
      {person.hasAgeLines && (
        <Path
          d={drawPenLines(AGE_LINES, detail, boldness)}
          fill={skin.ink}
          fillOpacity={0.6}
        />
      )}
      <Path
        d={drawPenLines(BROWS[person.brows], detail, boldness)}
        fill={browColor}
      />
    </>
  )
}

export function Eyes(props: PartProps) {
  return (
    <>
      <EyeWhites />
      <Irises {...props} />
      <Lids {...props} />
    </>
  )
}

export function EyeWhites() {
  return <Path d={eyeWhites} fill={EYE_WHITE} />
}

// The shadow that the upper lid throws on the eye.
function LidShadows({ color }: { color: string }) {
  return <Path d={lidShadows} fill={color} fillOpacity={0.32} />
}

export function Irises({ person, detail, boldness }: PartProps) {
  const skin = SKIN_TONES[person.skin]
  const isLarge = detail == 3
  let growth = 1

  if (detail == 1) {
    growth = 1.12
  }

  if (isLarge == false) {
    return <Path d={drawIrises(growth)} fill={skin.ink} />
  }

  return (
    <>
      <Path d={drawIrises(1)} fill={IRIS_EDGE} />
      <Path d={drawIrises(0.8)} fill={readIrisColor(person)} />
      {boldness < 1 && <Path d={irisGlows} fill="#ffffff" fillOpacity={0.2} />}
      <Path d={drawIrises(0.48)} fill={skin.ink} />
      <Path d={eyeLights} fill="#ffffff" />
    </>
  )
}

export function Lids({ person, detail, boldness }: PartProps) {
  const skin = SKIN_TONES[person.skin]
  const lines = [...listLidLines(FAR_EYE), ...listLidLines(NEAR_EYE)]

  if (person.hasFullLips) {
    lines.push(...LASHES)
  }

  return (
    <>
      {boldness < 1 && <LidShadows color={skin.ink} />}
      <Path d={drawPenLines(lines, detail, boldness)} fill={skin.ink} />
    </>
  )
}

// What is left of the eyes in the middle of a blink.
export function ClosedLids({ person, detail, boldness }: PartProps) {
  const skin = SKIN_TONES[person.skin]

  return (
    <Path
      d={drawPenLines(CLOSED_LID_LINES, detail, boldness)}
      fill={skin.ink}
    />
  )
}

export function OverHead({ person, detail, boldness }: PartProps) {
  const hair = readHair(person.hair)
  const tones = HAIR_TONES[person.hairColor]
  const skin = SKIN_TONES[person.skin]
  const volumeId = useSafeId()
  const flyaways = FLYAWAYS[person.hair]
  const hairline = HAIRLINES[person.hair]
  let hairStrength = 1

  if (person.hair == 'shaved') {
    hairStrength = 0.72
  }

  return (
    <>
      {hair.front != '' && (
        <>
          <Defs>
            <LinearGradient id={volumeId} x1="0" x2="1.2" y1="0.1" y2="0.6">
              <Stop offset="0.3" stopColor={tones.base} />
              <Stop offset="1" stopColor={tones.dark} />
            </LinearGradient>
          </Defs>
          {flyaways != null && detail > 1 && (
            <Path
              d={drawPenLines(flyaways, detail, boldness)}
              fill={tones.base}
            />
          )}
          <Path
            d={hair.front}
            fill={`url(#${volumeId})`}
            fillOpacity={hairStrength}
            fillRule="nonzero"
          />
          {hairline != null && detail == 3 && (
            <Path
              d={drawPenLines(hairline, detail, boldness)}
              fill={tones.base}
              fillOpacity={0.7}
            />
          )}
          <Path d={hair.shine} fill={tones.light} fillOpacity={0.36} />
          <Path
            d={drawPenLines(hair.darkStrands, detail, boldness)}
            fill={tones.dark}
          />
          <Path
            d={drawPenLines(hair.lightStrands, detail, boldness)}
            fill={tones.light}
            fillOpacity={0.8}
          />
        </>
      )}
      {person.hair == 'knot' && (
        <Path
          d={drawPenLines(KNOT_WISPS, detail, boldness)}
          fill={tones.base}
        />
      )}
      {person.hair == 'none' && person.headwear == null && (
        <Path d={drawPenLines(SKULL_LINES, detail, boldness)} fill={skin.ink} />
      )}
      {person.hair == 'ring' && (
        <Path
          d={drawPenLines(FRONT_SKULL_LINES, detail, boldness)}
          fill={skin.ink}
        />
      )}
      <Headwear boldness={boldness} detail={detail} person={person} />
      {person.hasEarring && person.headwear == null && (
        <Path d={EARRING} fill={EARRING_COLOR} />
      )}
      {person.glasses != null && (
        <Glasses boldness={boldness} detail={detail} person={person} />
      )}
    </>
  )
}

function Headwear({ person, detail, boldness }: PartProps) {
  if (person.headwear == null) {
    return null
  }

  const headwear = readHeadwear(person.headwear)
  const cloth = CLOTH_TONES[person.headwearColor]

  return (
    <>
      <Path d={headwear.mass} fill={cloth.base} fillRule="evenodd" />
      <Path d={headwear.shade} fill={cloth.dark} fillOpacity={0.32} />
      {headwear.band != '' && (
        <>
          <Path d={headwear.band} fill={cloth.base} />
          <Path d={headwear.band} fill={cloth.dark} fillOpacity={0.6} />
        </>
      )}
      <Path
        d={drawPenLines(headwear.lines, detail, boldness)}
        fill={readClothInk(cloth.dark)}
      />
    </>
  )
}

function Glasses({ person, boldness }: PartProps) {
  if (person.glasses == null) {
    return null
  }

  const glasses = GLASSES[person.glasses]

  return (
    <G
      fill="none"
      stroke={FRAME_COLOR}
      strokeLinecap="round"
      strokeWidth={2 * boldness}
    >
      <Path d={glasses.lenses} fill="#ffffff" fillOpacity={0.14} />
      <Path d={glasses.frame} />
    </G>
  )
}

function drawIrises(growth: number): string {
  const far = drawCircle(FAR_EYE.iris, round(FAR_EYE.irisRadius * growth))
  const near = drawCircle(NEAR_EYE.iris, round(NEAR_EYE.irisRadius * growth))

  return `${far}${near}`
}

function round(size: number): number {
  return Math.round(size * 100) / 100
}

function listLidLines(eye: EyeShape): PenLine[] {
  return [eye.upperLid, eye.fold, eye.lowerLid]
}

function readIrisColor(person: Person): string {
  if (person.hairColor == 'blond' || person.hairColor == 'ginger') {
    return '#6d7a80'
  }

  return '#6b4630'
}

// The colons that React puts in an id break the address of a gradient.
export function useSafeId(): string {
  return `ink${useId().split(':').join('')}`
}

const IRIS_EDGE = '#2a1b14'
const EARRING_COLOR = '#c9a25e'
const EARRING = drawCircle([141.4, 114.6], 2.6)

export const LIP_LIGHT = drawPenLine({
  points: [
    [87.4, 129.4],
    [92, 130.2],
    [96.6, 129.4],
  ],
  thickness: 1.7,
  detail: 3,
})

const INSIDE_OF_SCARF = drawCircle([98, 112], 41)

// Up to where the hair of a half bald head begins.
const FRONT_SKULL_LINES: readonly PenLine[] = [
  {
    points: [
      [66, 58],
      [72, 46],
      [84, 37.4],
      [102, 34],
      [122, 37],
      [136, 46],
      [142, 54],
    ],
    thickness: 2.2,
    detail: 1,
    pressure: 0.6,
  },
]

const SKULL_LINES: readonly PenLine[] = [
  {
    points: [
      [62.6, 82],
      [63, 68],
      [68, 52],
      [80, 40],
      [100, 34],
      [122, 37],
      [138, 48],
      [146, 66],
      [144.6, 86],
    ],
    thickness: 2.4,
    detail: 1,
    pressure: 0.75,
  },
]

const neckShape = drawShape(NECK)
const neckShade = drawShape(NECK_SHADE)
const earShape = drawShape(EAR)

const faceWashes = [...FACE_WASHES, ...SOCKET_WASHES]
  .map(function drawWash(wash) {
    return drawShape(wash)
  })
  .join('')

const eyeWhites = `${drawShape(FAR_EYE.white)}${drawShape(NEAR_EYE.white)}`

const lidShadows = [
  drawShape([
    [86.6, 95],
    [86.6, 95],
    [83.8, 91.2],
    [78.6, 89.6],
    [73.6, 91.2],
    [71, 94.4],
    [71, 94.4],
    [74.6, 93],
    [79, 91.8],
    [83.4, 93],
  ]),
  drawShape([
    [103.4, 95.2],
    [103.4, 95.2],
    [106.6, 91],
    [112, 89.2],
    [117.8, 90.8],
    [121.4, 94.4],
    [121.4, 94.4],
    [117, 92.8],
    [112, 91.6],
    [107, 92.8],
  ]),
].join('')

// The window in the eyes.
const eyeLights = [
  drawCircle([FAR_EYE.iris[0] - 1.6, FAR_EYE.iris[1] - 0.7], 1.1),
  drawCircle([NEAR_EYE.iris[0] - 1.7, NEAR_EYE.iris[1] - 0.8], 1.25),
].join('')

// Light that falls through the eye and lands low on the other side.
const irisGlows = [
  drawPenLine({
    points: [
      [76.4, 95.6],
      [79.4, 96.5],
      [81.6, 94.6],
    ],
    thickness: 1.7,
    detail: 3,
  }),
  drawPenLine({
    points: [
      [109, 95.8],
      [112.4, 96.8],
      [114.8, 94.6],
    ],
    thickness: 1.9,
    detail: 3,
  }),
].join('')

const freckles = FRECKLES.map(function drawFreckle(place) {
  return drawCircle(place, 0.75)
}).join('')
