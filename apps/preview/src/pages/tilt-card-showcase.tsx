import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { design } from 'touchmade/design'
import { useDesign } from 'touchmade/design-provider'
import { QrCode } from 'touchmade/qr-code'
import { TiltCard, TiltLayer } from 'touchmade/tilt-card'

import copy from '@/copy/tilt-card.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function TiltCardShowcase() {
  const [isCodeShown, setIsCodeShown] = useState(false)
  let line = copy.showcaseLine
  let label = copy.showcaseShow

  if (isCodeShown) {
    line = copy.showcaseLineOpen
    label = copy.showcaseHide
  }

  function turnToCode() {
    setIsCodeShown(isCodeShown == false)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{line}</Text>
      </View>

      <TiltCard label={label} onPress={turnToCode}>
        <View style={looks.card}>
          <TiltLayer depth={-90} style={looks.rings}>
            <Rings />
          </TiltLayer>

          {isCodeShown && <CodeSide />}
          {isCodeShown == false && <FrontSide />}
        </View>
      </TiltCard>
    </ShowcaseSheet>
  )
}

function FrontSide() {
  return (
    <View style={looks.front}>
      <TiltLayer depth={30}>
        <Text style={looks.museum}>{copy.showcaseMuseum}</Text>
        <Text style={looks.quiet}>{copy.showcaseKind}</Text>
      </TiltLayer>

      <TiltLayer depth={60}>
        <Text style={looks.person}>{copy.showcasePerson}</Text>
        <Text style={looks.quiet}>{copy.showcaseUntil}</Text>
      </TiltLayer>
    </View>
  )
}

function CodeSide() {
  return (
    <View style={looks.code}>
      <TiltLayer depth={45}>
        <QrCode entrance="none" size="md" text={copy.showcaseCode} />
      </TiltLayer>
      <Text style={looks.quiet}>{copy.showcaseCode}</Text>
    </View>
  )
}

// Rings like those of a tree, for a museum that keeps growing.
function Rings() {
  const { primaryForeground } = useDesign()

  return (
    <Svg height="100%" viewBox="0 0 340 250" width="100%">
      {RING_SIZES.map(function drawRing(size) {
        return (
          <Circle
            cx={262 - size * 0.12}
            cy={96 + size * 0.1}
            fill="none"
            key={size}
            r={size}
            stroke={primaryForeground}
            strokeOpacity={0.24 - size / 1100}
            strokeWidth={1}
          />
        )
      })}
      <Circle cx={261} cy={97} fill={primaryForeground} r={5} />
    </Svg>
  )
}

const RING_SIZES = [16, 26, 37, 49, 62, 76, 91, 107, 124, 142, 161, 181, 202]
const CARD_HEIGHT = 196

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  card: {
    height: CARD_HEIGHT,
    backgroundColor: design.primary,
  },
  // Larger than the card, so its edge stays out of sight when it moves.
  rings: {
    position: 'absolute',
    top: -24,
    bottom: -24,
    start: -24,
    end: -24,
  },
  front: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 20,
  },
  code: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  museum: {
    color: design.primaryForeground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 24,
  },
  person: {
    color: design.primaryForeground,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  quiet: {
    color: design.primaryForeground,
    fontSize: 13,
    lineHeight: 18,
    opacity: 0.72,
  },
})
