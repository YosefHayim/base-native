import { useId } from 'react'
import {
  ClipPath,
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg'

import { EYE_WHITES, HEAD_OUTLINES } from './people-soft-face'
import type { SoftPerson } from './people-soft-person'

const PAINT_NAMES = [
  'backdrop',
  'skin',
  'skinShade',
  'ear',
  'neck',
  'neckShade',
  'hair',
  'hairBack',
  'hairSheen',
  'upperLip',
  'cloth',
  'clothEdge',
  'cover',
  'glow',
  'dusk',
  'blush',
  'iris',
  'eyeWhite',
  'lowerLip',
  'beard',
  'stubble',
  'faceOnly',
  'eyesOnly',
  'bounce',
] as const

export type PaintName = (typeof PAINT_NAMES)[number]

export type Paints = Record<PaintName, string>

// Every drawing has its own paints, so faces in a list never share a color.
export function usePaints(): Paints {
  // A paint address breaks on the colons that useId puts in.
  const drawingId = useId().replaceAll(':', '')

  return namePaints(`soft-person-${drawingId}`)
}

function namePaints(drawingId: string): Paints {
  const paints: Partial<Paints> = {}

  for (const name of PAINT_NAMES) {
    paints[name] = `${drawingId}-${name}`
  }

  return paints as Paints
}

export function paintWith(paintId: string): string {
  return `url(#${paintId})`
}

interface PersonPaintsProps {
  person: SoftPerson
  paints: Paints
  // Each paint is a view of its own on a phone, so a drawing only takes the
  // ones it uses.
  used: readonly PaintName[]
}

// One large soft light from the upper left. Everything turns away from it to
// the lower right, where a little light comes back from the room.
export function PersonPaints({ person, paints, used }: PersonPaintsProps) {
  const { skin, hairColor, backdrop } = person

  return (
    <Defs>
      {used.includes('faceOnly') && (
        <ClipPath id={paints.faceOnly}>
          <Path d={HEAD_OUTLINES[person.headShape]} />
        </ClipPath>
      )}
      {used.includes('eyesOnly') && (
        <ClipPath id={paints.eyesOnly}>
          <Path d={EYE_WHITES[person.eyeShape]} />
        </ClipPath>
      )}

      {/* Thin on the cheeks, so it has no edge there. */}
      {used.includes('stubble') && (
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={paints.stubble}
          x1="120"
          x2="120"
          y1="106"
          y2="146"
        >
          <Stop offset="0" stopColor={hairColor.base} stopOpacity="0" />
          <Stop offset="1" stopColor={hairColor.base} stopOpacity="1" />
        </LinearGradient>
      )}

      {used.includes('bounce') && (
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={paints.bounce}
          x1="138"
          x2="166"
          y1="130"
          y2="122"
        >
          <Stop offset="0" stopColor={skin.light} stopOpacity="0" />
          <Stop offset="1" stopColor={skin.light} stopOpacity="0.28" />
        </LinearGradient>
      )}

      {used.includes('backdrop') && (
        <RadialGradient
          cx="86"
          cy="70"
          gradientUnits="userSpaceOnUse"
          id={paints.backdrop}
          r="150"
        >
          <Stop offset="0" stopColor={backdrop.light} />
          <Stop offset="1" stopColor={backdrop.base} />
        </RadialGradient>
      )}

      {used.includes('skin') && (
        <RadialGradient
          cx="101"
          cy="84"
          gradientUnits="userSpaceOnUse"
          id={paints.skin}
          r="100"
        >
          <Stop offset="0" stopColor={skin.light} />
          <Stop offset="0.5" stopColor={skin.base} />
          <Stop offset="0.86" stopColor={skin.shade} />
          <Stop offset="1" stopColor={skin.shade} />
        </RadialGradient>
      )}

      {used.includes('skinShade') && (
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={paints.skinShade}
          x1="112"
          x2="168"
          y1="96"
          y2="116"
        >
          <Stop offset="0" stopColor={skin.shade} stopOpacity="0" />
          <Stop offset="0.45" stopColor={skin.shade} stopOpacity="0.36" />
          <Stop offset="0.86" stopColor={skin.deep} stopOpacity="0.58" />
          <Stop offset="1" stopColor={skin.shade} stopOpacity="0.4" />
        </LinearGradient>
      )}

      {used.includes('ear') && (
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={paints.ear}
          x1="66"
          x2="174"
          y1="100"
          y2="108"
        >
          <Stop offset="0" stopColor={skin.base} />
          <Stop offset="0.12" stopColor={skin.shade} />
          <Stop offset="0.88" stopColor={skin.shade} />
          <Stop offset="1" stopColor={skin.deep} />
        </LinearGradient>
      )}

      {used.includes('neck') && (
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={paints.neck}
          x1="92"
          x2="150"
          y1="160"
          y2="176"
        >
          <Stop offset="0" stopColor={skin.base} />
          <Stop offset="0.45" stopColor={skin.base} />
          <Stop offset="1" stopColor={skin.shade} />
        </LinearGradient>
      )}

      {used.includes('neckShade') && (
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={paints.neckShade}
          x1="118"
          x2="122"
          y1="150"
          y2="190"
        >
          <Stop offset="0" stopColor={skin.deep} stopOpacity="1" />
          <Stop offset="0.45" stopColor={skin.deep} stopOpacity="0.72" />
          <Stop offset="1" stopColor={skin.deep} stopOpacity="0" />
        </LinearGradient>
      )}

      {used.includes('hair') && (
        <RadialGradient
          cx="96"
          cy="54"
          gradientUnits="userSpaceOnUse"
          id={paints.hair}
          r="160"
        >
          <Stop offset="0" stopColor={hairColor.light} />
          <Stop offset="0.3" stopColor={hairColor.base} />
          <Stop offset="0.5" stopColor={hairColor.base} />
          <Stop offset="1" stopColor={hairColor.deep} />
        </RadialGradient>
      )}

      {used.includes('hairBack') && (
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={paints.hairBack}
          x1="60"
          x2="180"
          y1="60"
          y2="180"
        >
          <Stop offset="0" stopColor={hairColor.base} />
          <Stop offset="0.4" stopColor={hairColor.deep} />
          <Stop offset="1" stopColor={hairColor.deep} />
        </LinearGradient>
      )}

      {used.includes('hairSheen') && (
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={paints.hairSheen}
          x1="70"
          x2="150"
          y1="96"
          y2="42"
        >
          <Stop offset="0" stopColor={hairColor.light} stopOpacity="0" />
          <Stop offset="0.36" stopColor={hairColor.light} stopOpacity="0.5" />
          <Stop offset="0.74" stopColor={hairColor.light} stopOpacity="0" />
        </LinearGradient>
      )}

      {used.includes('upperLip') && (
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={paints.upperLip}
          x1="112"
          x2="124"
          y1="138"
          y2="147"
        >
          <Stop offset="0" stopColor={skin.lip} />
          <Stop offset="1" stopColor={skin.lipDeep} stopOpacity="0.85" />
        </LinearGradient>
      )}

      {used.includes('cloth') && (
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={paints.cloth}
          x1="50"
          x2="190"
          y1="180"
          y2="280"
        >
          <Stop offset="0" stopColor="#ffffff" stopOpacity="0.3" />
          <Stop offset="0.35" stopColor="#ffffff" stopOpacity="0" />
          <Stop offset="0.6" stopColor="#241a16" stopOpacity="0.1" />
          <Stop offset="1" stopColor="#241a16" stopOpacity="0.42" />
        </LinearGradient>
      )}

      {used.includes('clothEdge') && (
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={paints.clothEdge}
          x1="20"
          x2="100"
          y1="200"
          y2="196"
        >
          <Stop offset="0" stopColor="#fff6ea" stopOpacity="0.1" />
          <Stop offset="0.5" stopColor="#fff6ea" stopOpacity="0.7" />
          <Stop offset="1" stopColor="#fff6ea" stopOpacity="0" />
        </LinearGradient>
      )}

      {used.includes('cover') && (
        <RadialGradient
          cx="92"
          cy="46"
          gradientUnits="userSpaceOnUse"
          id={paints.cover}
          r="150"
        >
          <Stop offset="0" stopColor="#ffffff" stopOpacity="0.42" />
          <Stop offset="0.35" stopColor="#ffffff" stopOpacity="0" />
          <Stop offset="0.6" stopColor="#1f1512" stopOpacity="0.18" />
          <Stop offset="1" stopColor="#1f1512" stopOpacity="0.5" />
        </RadialGradient>
      )}

      {used.includes('glow') && (
        <RadialGradient id={paints.glow}>
          <Stop offset="0" stopColor="#fffaf2" stopOpacity="1" />
          <Stop offset="0.5" stopColor="#fffaf2" stopOpacity="0.4" />
          <Stop offset="1" stopColor="#fffaf2" stopOpacity="0" />
        </RadialGradient>
      )}

      {used.includes('dusk') && (
        <RadialGradient id={paints.dusk}>
          <Stop offset="0" stopColor={skin.deep} stopOpacity="1" />
          <Stop offset="0.5" stopColor={skin.deep} stopOpacity="0.45" />
          <Stop offset="1" stopColor={skin.deep} stopOpacity="0" />
        </RadialGradient>
      )}

      {used.includes('blush') && (
        <RadialGradient id={paints.blush}>
          <Stop offset="0" stopColor={skin.blush} stopOpacity="1" />
          <Stop offset="0.5" stopColor={skin.blush} stopOpacity="0.45" />
          <Stop offset="1" stopColor={skin.blush} stopOpacity="0" />
        </RadialGradient>
      )}

      {used.includes('iris') && (
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={paints.iris}
          x1="120"
          x2="120"
          y1="101"
          y2="113"
        >
          <Stop offset="0" stopColor="#1b110d" stopOpacity="0.75" />
          <Stop offset="0.5" stopColor="#1b110d" stopOpacity="0.15" />
          <Stop offset="1" stopColor="#ffe3c0" stopOpacity="0.45" />
        </LinearGradient>
      )}

      {used.includes('eyeWhite') && (
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={paints.eyeWhite}
          x1="120"
          x2="120"
          y1="101"
          y2="113"
        >
          <Stop offset="0" stopColor="#c9b4a8" />
          <Stop offset="0.45" stopColor="#f7f1ec" />
          <Stop offset="1" stopColor="#fffdfa" />
        </LinearGradient>
      )}

      {used.includes('lowerLip') && (
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={paints.lowerLip}
          x1="112"
          x2="126"
          y1="143"
          y2="153"
        >
          <Stop offset="0" stopColor={skin.lip} />
          <Stop offset="0.5" stopColor={skin.lip} />
          <Stop offset="1" stopColor={skin.lipDeep} stopOpacity="0.85" />
        </LinearGradient>
      )}

      {used.includes('beard') && (
        <RadialGradient
          cx="100"
          cy="136"
          gradientUnits="userSpaceOnUse"
          id={paints.beard}
          r="72"
        >
          <Stop offset="0" stopColor={hairColor.light} />
          <Stop offset="0.3" stopColor={hairColor.base} />
          <Stop offset="1" stopColor={hairColor.deep} />
        </RadialGradient>
      )}
    </Defs>
  )
}
