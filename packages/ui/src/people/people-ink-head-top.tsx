import { Defs, G, LinearGradient, Path, Stop } from 'react-native-svg'
import { LIGHT } from '../design/light-and-shade'
import { COVERINGS, GLASSES } from './people-ink-clothes'
import { EARRING_COLOR, FRAME_COLOR } from './people-ink-colors'
import { BUN_WISPS, FLYAWAYS, HAIR_SHAPES, HAIRLINES } from './people-ink-hair'
import { type PartProps, useSafeId } from './people-ink-parts'
import { drawCircle, drawPenLines, type PenLine } from './people-ink-pen'

// Hair that falls behind the neck, or the dark inside of a scarf.
export function BehindHead({ person, detail }: PartProps) {
  const { shownHair, hairTone, coveringTone } = person
  const hair = HAIR_SHAPES[shownHair]

  if (person.headCovering == 'headscarf') {
    return <Path d={INSIDE_OF_SCARF} fill={coveringTone.dark} />
  }

  if (hair.behind == '') {
    return null
  }

  const isCurly = shownHair == 'afro' || shownHair == 'curls'

  return (
    <>
      <Path d={hair.behind} fill={hairTone.base} />
      <Path d={hair.behind} fill={hairTone.dark} fillOpacity={0.38} />
      {detail == 3 && isCurly == false && (
        <Path
          d={hair.behind}
          fill="none"
          stroke={hairTone.dark}
          strokeOpacity={0.7}
          strokeWidth={1}
        />
      )}
    </>
  )
}

export function OverHead(props: PartProps) {
  const { person } = props

  return (
    <>
      <Hair {...props} />
      <BareSkull {...props} />
      <Covering {...props} />
      {person.hasEarrings && person.showsEar && (
        <Path d={EARRING} fill={EARRING_COLOR} />
      )}
    </>
  )
}

function Hair({ person, detail, boldness }: PartProps) {
  const volumeId = useSafeId()
  const { shownHair, hairTone } = person
  const hair = HAIR_SHAPES[shownHair]
  const flyaways = FLYAWAYS[shownHair]
  const hairline = HAIRLINES[shownHair]
  let hairStrength = 1

  if (hair.front == '') {
    return null
  }

  if (shownHair == 'flat') {
    hairStrength = 0.8
  }

  return (
    <>
      <Defs>
        <LinearGradient id={volumeId} x1="0" x2="1.2" y1="0.1" y2="0.6">
          <Stop offset="0.3" stopColor={hairTone.base} />
          <Stop offset="1" stopColor={hairTone.dark} />
        </LinearGradient>
      </Defs>
      {flyaways != null && detail > 1 && (
        <Path
          d={drawPenLines(flyaways, detail, boldness)}
          fill={hairTone.base}
        />
      )}
      <Path
        d={hair.front}
        fill={`url(#${volumeId})`}
        fillOpacity={hairStrength}
      />
      {hairline != null && detail == 3 && (
        <Path
          d={drawPenLines(hairline, detail, boldness)}
          fill={hairTone.base}
          fillOpacity={0.7}
        />
      )}
      <Path d={hair.shine} fill={hairTone.light} fillOpacity={0.36} />
      <Path
        d={drawPenLines(hair.darkStrands, detail, boldness)}
        fill={hairTone.dark}
      />
      <Path
        d={drawPenLines(hair.lightStrands, detail, boldness)}
        fill={hairTone.light}
        fillOpacity={0.8}
      />
      {shownHair == 'bun' && (
        <Path
          d={drawPenLines(BUN_WISPS, detail, boldness)}
          fill={hairTone.base}
        />
      )}
    </>
  )
}

function BareSkull({ person, detail, boldness }: PartProps) {
  const { shownHair, headCovering } = person
  const isCovered = headCovering != 'none' && headCovering != 'kippah'
  let skullLines = WHOLE_SKULL_LINES

  if (shownHair == 'thinning') {
    skullLines = FRONT_SKULL_LINES
  }

  if (isCovered || (shownHair != 'none' && shownHair != 'thinning')) {
    return null
  }

  return (
    <Path
      d={drawPenLines(skullLines, detail, boldness)}
      fill={person.skinTone.ink}
    />
  )
}

function Covering({ person, detail, boldness }: PartProps) {
  if (person.headCovering == 'none') {
    return null
  }

  const covering = COVERINGS[person.headCovering]
  const cloth = person.coveringTone

  return (
    <>
      <Path d={covering.mass} fill={cloth.base} fillRule="evenodd" />
      <Path d={covering.shade} fill={cloth.dark} fillOpacity={0.32} />
      {covering.band != '' && (
        <>
          <Path d={covering.band} fill={cloth.base} />
          <Path
            d={covering.band}
            fill={cloth.dark}
            fillOpacity={covering.bandShade}
          />
        </>
      )}
      <Path
        d={drawPenLines(covering.lines, detail, boldness)}
        fill={cloth.ink}
      />
    </>
  )
}

export function Glasses({ person, boldness }: PartProps) {
  if (person.glasses == 'none') {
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
      <Path d={glasses.lenses} fill={LIGHT} fillOpacity={0.14} />
      <Path d={glasses.frame} />
    </G>
  )
}

const EARRING = drawCircle([141.4, 114.6], 2.6)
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

const WHOLE_SKULL_LINES: readonly PenLine[] = [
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
