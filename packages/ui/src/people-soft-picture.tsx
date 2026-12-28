import Svg, { G, Rect } from 'react-native-svg'
import { PersonPaints, paintWith, usePaints } from './people-soft-paints'
import {
  AgeLines,
  Beard,
  Brows,
  Clothes,
  Cover,
  CoverShadow,
  type Detail,
  EyeLids,
  EyeSockets,
  EyeWhites,
  Glasses,
  HairBehind,
  HairInFront,
  Irises,
  Mouth,
  Neck,
  Nose,
  Skull,
} from './people-soft-parts'
import type { SoftPerson } from './people-soft-person'
import { listUsedPaints } from './people-soft-used-paints'

export interface SoftPersonPictureProps {
  person: SoftPerson
  detail: Detail
}

export const WHOLE_BUST = '28 20 184 184'
// A small face comes closer, so the eyes still say who it is.
const CLOSE_UP = '44 30 152 152'
const BODY_RISE = -7

export function SoftPersonPicture({ person, detail }: SoftPersonPictureProps) {
  const paints = usePaints()
  const parts = { person, paints, detail }
  let frame = WHOLE_BUST

  if (detail == 'few') {
    frame = CLOSE_UP
  }

  return (
    <Svg height="100%" viewBox={frame} width="100%">
      <PersonPaints
        paints={paints}
        person={person}
        used={listUsedPaints(person, detail)}
      />
      <Rect
        fill={paintWith(paints.backdrop)}
        height={240}
        width={240}
        x={0}
        y={0}
      />

      <G transform={leanHead(person)}>
        <HairBehind {...parts} />
      </G>
      <G y={BODY_RISE}>
        <Neck {...parts} />
        <Clothes {...parts} />
      </G>

      <G transform={leanHead(person)}>
        <Skull {...parts} />
        <Beard {...parts} />
        <G x={person.turn}>
          <EyeSockets {...parts} />
          <AgeLines {...parts} />
          <EyeWhites {...parts} />
          <Irises {...parts} />
          <EyeLids {...parts} />
          <Brows {...parts} />
          <Nose {...parts} />
          <Mouth {...parts} />
        </G>
        <CoverShadow {...parts} />
        <HairInFront {...parts} />
        <Cover {...parts} />
        <G x={person.turn}>
          <Glasses {...parts} />
        </G>
      </G>
    </Svg>
  )
}

export function leanHead(person: SoftPerson): string {
  return `rotate(${person.lean} 120 165)`
}
