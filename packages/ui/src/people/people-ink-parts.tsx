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

import { CLOTHES } from './people-ink-clothes'
import { EYE_WHITE } from './people-ink-colors'
import {
  AGE_LINES,
  BROWS,
  EAR,
  EAR_LINES,
  FACE_WASHES,
  FRECKLES,
  HATCHES,
  LIGHTS,
  MOUTHS,
  NECK,
  NECK_LINES,
  NECK_SHADE,
  NOSES,
  readFaceShade,
  readHead,
  readJawLines,
  SOCKET_WASHES,
} from './people-ink-face'
import { BEARDS } from './people-ink-hair'
import {
  type Detail,
  drawCircle,
  drawPenLine,
  drawPenLines,
  drawShape,
} from './people-ink-pen'
import type { InkPerson } from './people-ink-person'

export interface PartProps {
  person: InkPerson
  detail: Detail
  // How thick the pen is, so a small picture keeps its lines.
  boldness: number
}

// The shoulders come close to the chin, so a circle still shows the clothes.
export const USUAL_BUILD = 'translate(0 -8)'
const BROAD_BUILD = 'translate(-14.6 -12) scale(1.13 1.02)'

export function Body({ person, detail, boldness }: PartProps) {
  const clothes = CLOTHES[person.clothes]
  const { skinTone, clothTone, trimTone } = person
  let build = USUAL_BUILD

  if (person.hasBroadShoulders) {
    build = BROAD_BUILD
  }

  return (
    <G transform={build}>
      {person.headCovering != 'headscarf' && (
        <>
          <Path d={neckShape} fill={skinTone.base} />
          <Path d={neckShade} fill={skinTone.shade} fillOpacity={0.85} />
          <Path
            d={drawPenLines(NECK_LINES, detail, boldness)}
            fill={skinTone.ink}
          />
        </>
      )}
      <Path d={clothes.mass} fill={clothTone.base} />
      <Path d={clothes.shade} fill={clothTone.dark} fillOpacity={0.3} />
      {clothes.trim != '' && <Path d={clothes.trim} fill={trimTone.base} />}
      <Path
        d={drawPenLines(clothes.lines, detail, boldness)}
        fill={clothTone.ink}
      />
    </G>
  )
}

export function Head({ person, detail, boldness }: PartProps) {
  const lightId = useSafeId()
  const cheekId = useSafeId()
  const shadeId = useSafeId()
  const { skinTone } = person

  return (
    <>
      <Defs>
        <LinearGradient id={lightId} x1="0" x2="1" y1="0.1" y2="0.45">
          <Stop offset="0" stopColor={skinTone.light} />
          <Stop offset="0.75" stopColor={skinTone.base} />
        </LinearGradient>
        <LinearGradient id={shadeId} x1="0" x2="1" y1="0.4" y2="0.5">
          <Stop offset="0.1" stopColor={skinTone.shade} stopOpacity={0.2} />
          <Stop offset="0.9" stopColor={skinTone.shade} stopOpacity={0.8} />
        </LinearGradient>
        {detail > 1 && (
          <RadialGradient id={cheekId}>
            <Stop offset="0" stopColor={skinTone.lips} stopOpacity={0.32} />
            <Stop offset="1" stopColor={skinTone.lips} stopOpacity={0} />
          </RadialGradient>
        )}
      </Defs>
      {person.showsEar && (
        <>
          <Path d={earShape} fill={skinTone.base} />
          {detail == 3 && (
            <Path d={earShape} fill={skinTone.shade} fillOpacity={0.35} />
          )}
          <Path
            d={drawPenLines(EAR_LINES, detail, boldness)}
            fill={skinTone.ink}
          />
        </>
      )}
      <Path
        d={drawShape(readHead(person.faceShape))}
        fill={`url(#${lightId})`}
      />
      <Path
        d={drawShape(readFaceShade(person.faceShape))}
        fill={`url(#${shadeId})`}
      />
      {detail > 1 && (
        <>
          <Path d={faceWashes} fill={skinTone.shade} fillOpacity={0.42} />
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
        <>
          <Path
            d={drawPenLines(HATCHES, detail, boldness)}
            fill={skinTone.ink}
            fillOpacity={0.24}
          />
          <Path
            d={drawPenLines(LIGHTS, detail)}
            fill={skinTone.light}
            fillOpacity={0.8}
          />
        </>
      )}
      {person.hasFreckles && detail > 1 && (
        <Path d={freckles} fill={skinTone.shade} fillOpacity={0.75} />
      )}
    </>
  )
}

export function Beard({ person, detail, boldness }: PartProps) {
  if (person.facialHair == 'none') {
    return null
  }

  if (person.facialHair == 'stubble') {
    return <Stubble boldness={boldness} detail={detail} person={person} />
  }

  const beard = BEARDS[person.facialHair]

  return (
    <>
      <Path d={beard.mass} fill={person.hairTone.base} />
      <Path
        d={drawPenLines(beard.strands, detail, boldness)}
        fill={person.hairTone.dark}
        fillOpacity={0.75}
      />
    </>
  )
}

// Skin shows through it. It starts thin on the cheeks and is full at the chin.
function Stubble({ person, detail, boldness }: PartProps) {
  const growthId = useSafeId()
  const { skinTone, hairTone } = person
  const isGrey = person.hairColor == 'grey' || person.hairColor == 'white'

  // The hair color itself would turn green on warm skin.
  let color = skinTone.ink
  let strength = 0.36
  let strandStrength = 0.6

  if (isGrey) {
    color = hairTone.base
    strength = 0.62
    strandStrength = 0.4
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
      <Path d={BEARDS.stubble.mass} fill={`url(#${growthId})`} />
      <Path
        d={drawPenLines(BEARDS.stubble.strands, detail, boldness)}
        fill={hairTone.dark}
        fillOpacity={strandStrength}
      />
    </>
  )
}

export function Mouth({ person, detail, boldness }: PartProps) {
  const { skinTone } = person
  const mouth = MOUTHS[person.expression]
  const upperLip = drawShape(mouth.upperLip)
  const lowerLip = drawShape(mouth.lowerLip)
  let lipStrength = 0.5

  if (person.hasMakeup) {
    lipStrength = 0.95
  }

  return (
    <>
      {person.facialHair != 'none' && (
        <Path d={`${upperLip}${lowerLip}`} fill={skinTone.base} />
      )}
      <Path d={upperLip} fill={skinTone.lips} fillOpacity={lipStrength} />
      <Path
        d={lowerLip}
        fill={skinTone.lips}
        fillOpacity={lipStrength * 0.72}
      />
      {mouth.teeth != null && (
        <Path d={drawShape(mouth.teeth)} fill={EYE_WHITE} />
      )}
      {mouth.teeth == null && detail == 3 && (
        <Path d={LIP_LIGHT} fill={skinTone.light} fillOpacity={0.5} />
      )}
      <Path
        d={drawPenLines(mouth.lines, detail, boldness)}
        fill={skinTone.ink}
      />
    </>
  )
}

export function JawLines({ person, detail, boldness }: PartProps) {
  const jawLines = readJawLines(person.faceShape)

  return (
    <Path
      d={drawPenLines(jawLines, detail, boldness)}
      fill={person.skinTone.ink}
    />
  )
}

export function NoseAndBrows({ person, detail, boldness }: PartProps) {
  return (
    <>
      <Path
        d={drawPenLines(NOSES[person.nose], detail, boldness)}
        fill={person.skinTone.ink}
      />
      {person.hasAgeLines && (
        <Path
          d={drawPenLines(AGE_LINES, detail, boldness)}
          fill={person.skinTone.ink}
          fillOpacity={0.6}
        />
      )}
      <Path
        d={drawPenLines(BROWS[person.brows], detail, boldness)}
        fill={person.hairTone.dark}
      />
    </>
  )
}

// The colons that React puts in an id break the address of a gradient.
export function useSafeId(): string {
  return `ink${useId().split(':').join('')}`
}

export const LIP_LIGHT = drawPenLine({
  points: [
    [87.4, 129.4],
    [92, 130.2],
    [96.6, 129.4],
  ],
  thickness: 1.7,
  detail: 3,
})

const neckShape = drawShape(NECK)
const neckShade = drawShape(NECK_SHADE)
const earShape = drawShape(EAR)

const faceWashes = [...FACE_WASHES, ...SOCKET_WASHES]
  .map(function drawWash(wash) {
    return drawShape(wash)
  })
  .join('')

const freckles = FRECKLES.map(function drawFreckle(place) {
  return drawCircle(place, 0.85)
}).join('')
