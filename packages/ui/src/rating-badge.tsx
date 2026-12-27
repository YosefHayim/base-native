import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { type RatingSize, RatingStars } from './rating-stars'
import { Text } from './text'

export type RatingBadgeVariant = 'dark' | 'light'

interface WreathProps {
  color: string
}

interface RatingBadgeProps {
  title: string
  description: string
  value: number
  size?: RatingSize
  variant?: RatingBadgeVariant
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface WreathLeaf {
  x: number
  y: number
  turn: number
  size: number
}

// Lies along the x axis, with its stalk at zero.
const LEAF = 'M0 0C2.6-3.7 7.6-4 11.5 0 7.6 2.6 2.8 2.7 0 0z'

// The leaves sit in pairs on a bow, smaller towards the tip, which has one more.
const PAIR_STEPS = [0, 1, 2, 3, 4, 5, 6]
const TIP_STEP = 7

function growAlongBow(step: number): WreathLeaf {
  const bowCenter = { x: 47, y: 41 }
  const bowRadius = 38
  const angle = 112 + step * 17
  const radians = (angle * Math.PI) / 180

  return {
    x: bowCenter.x + bowRadius * Math.cos(radians),
    y: bowCenter.y + bowRadius * Math.sin(radians),
    turn: angle + 90,
    size: 1 - step * 0.045,
  }
}

function growLeafPair(step: number): WreathLeaf[] {
  const spread = 32
  const middle = growAlongBow(step)

  return [
    { ...middle, turn: middle.turn - spread },
    { ...middle, turn: middle.turn + spread },
  ]
}

const wreathLeaves = [
  ...PAIR_STEPS.flatMap(growLeafPair),
  growAlongBow(TIP_STEP),
]

function Wreath({ color }: WreathProps) {
  const wreathWidth = 36
  const wreathHeight = 81

  return (
    <Svg
      height={wreathHeight}
      viewBox={`0 0 ${wreathWidth} ${wreathHeight}`}
      width={wreathWidth}
    >
      {wreathLeaves.map(function showLeaf(leaf) {
        return (
          <Path
            key={leaf.turn}
            d={LEAF}
            fill={color}
            transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.turn}) scale(${leaf.size})`}
          />
        )
      })}
    </Svg>
  )
}

export function RatingBadge({
  size = 'md',
  description,
  title,
  variant = 'dark',
  value,
  style,
  entrance,
}: RatingBadgeProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const wreathColor = readWreathColor(variant, design)
  const titleColor = readTitleColor(variant, design)
  const subtitleColor = readSubtitleColor(variant, design)
  const wreathStarColor = '#facc15'

  return (
    <Entrance preset={entrance} style={style}>
      <View style={looks.row}>
        <View style={looks.leftWreath}>
          <Wreath color={wreathColor} />
        </View>

        <View style={looks.middle}>
          <RatingStars color={wreathStarColor} size={size} value={value} />
          <Text style={[looks.title, { color: titleColor }]}>{title}</Text>
          <Text style={[looks.subtitle, { color: subtitleColor }]}>
            {description}
          </Text>
        </View>

        <View style={looks.rightWreath}>
          <Wreath color={wreathColor} />
        </View>
      </View>
    </Entrance>
  )
}

const mirroredScale = -1
const wreathOverlap = -2

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
    },
    leftWreath: {
      marginRight: wreathOverlap,
    },
    rightWreath: {
      marginLeft: wreathOverlap,
      transform: [{ scaleX: mirroredScale }],
    },
    middle: {
      flexShrink: 1,
      alignItems: 'center',
      gap: design.captionGap,
    },
    title: {
      fontSize: design.labelSize,
      fontWeight: '600',
      textAlign: 'center',
    },
    subtitle: {
      fontSize: design.labelSize,
      textAlign: 'center',
    },
  })

  return looks
}

function readWreathColor(tone: RatingBadgeVariant, design: Design): string {
  switch (tone) {
    case 'dark':
      return design.foreground

    case 'light':
      return design.background
  }
}

function readTitleColor(tone: RatingBadgeVariant, design: Design): string {
  switch (tone) {
    case 'dark':
      return design.foreground

    case 'light':
      return design.background
  }
}

function readSubtitleColor(tone: RatingBadgeVariant, design: Design): string {
  switch (tone) {
    case 'dark':
      return design.mutedForeground

    case 'light':
      return design.border
  }
}

prepareLooks(describeLooks)
