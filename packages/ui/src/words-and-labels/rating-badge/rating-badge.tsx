import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { RatingSize } from '../../choices/rating-stars/rating-stars'
import { keepRatingInRange } from '../../choices/rating-stars/rules'
import type { SomeWords } from '../../design/language'
import { useLocale } from '../../design/locale'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { mixNumbers, useGlide } from '../../hooks/use-glide'
import { useWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import { Text } from '../text/text'
import {
  BRANCH_HEIGHT,
  BRANCH_WIDTH,
  LEAF_PATH,
  listLeaves,
  readLeafLight,
  type WreathLeaf,
} from './leaves'

export type RatingBadgeVariant = 'dark' | 'light'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    ratingBadge: RatingBadgeWords
  }
}

interface RatingBadgeWords {
  ratingOfFive: (rating: string) => string
}

const englishWords = {
  // Only heard, with a screen reader.
  ratingOfFive(rating: string) {
    return `${rating} of 5`
  },
}

interface RatingBadgeProps {
  title: string
  description: string
  value: number
  size?: RatingSize
  variant?: RatingBadgeVariant
  words?: SomeWords<RatingBadgeWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface BranchProps {
  rating: number
  color: string
  height: number
}

interface BadgeColors {
  branch: string
  words: string
  quietWords: string
}

// The wreath is the rating: two leaves on each side for every star.
export function RatingBadge({
  title,
  description,
  value,
  size = 'md',
  variant = 'dark',
  words: passedWords,
  style,
  entrance,
}: RatingBadgeProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const locale = useLocale()
  const words = useWords('ratingBadge', englishWords, passedWords)
  const rating = keepRatingInRange(value)
  const shownEntrance = entrance ?? design.motion.entrance
  const litRating = useGlide({
    start: pickFirstRating(shownEntrance, rating),
    target: rating,
    mix: mixNumbers,
  })

  const colors = pickColors(variant, design)
  const { branchHeight, numberSize } = pickMeasures(size)
  const writtenRating = rating.toLocaleString(locale, ONE_DECIMAL)

  return (
    <Entrance preset={entrance} style={style}>
      <View style={styles.badge}>
        <Branch
          color={colors.branch}
          height={branchHeight}
          rating={litRating}
        />

        <View style={styles.middle}>
          <View aria-label={words.ratingOfFive(writtenRating)} role="img">
            <MovingNumber
              style={[
                styles.number,
                {
                  color: colors.words,
                  fontSize: numberSize,
                  lineHeight: Math.round(numberSize * 1.15),
                },
              ]}
            >
              {writtenRating}
            </MovingNumber>
          </View>

          <Text style={[styles.title, { color: colors.words }]}>{title}</Text>
          <Text style={[styles.description, { color: colors.quietWords }]}>
            {description}
          </Text>
        </View>

        <View style={styles.mirrored}>
          <Branch
            color={colors.branch}
            height={branchHeight}
            rating={litRating}
          />
        </View>
      </View>
    </Entrance>
  )
}

function Branch({ rating, color, height }: BranchProps) {
  return (
    <Svg
      aria-hidden={true}
      height={height}
      viewBox={`0 0 ${BRANCH_WIDTH} ${BRANCH_HEIGHT}`}
      width={(height * BRANCH_WIDTH) / BRANCH_HEIGHT}
    >
      {LEAVES.map(function showLeaf(leaf, leafNumber) {
        const light = readLeafLight(rating, leafNumber)

        return (
          <Path
            d={LEAF_PATH}
            fill={color}
            fillOpacity={mixNumbers({ from: UNLIT, to: 1, share: light })}
            key={leaf.y}
            transform={writeLeafPlace(leaf)}
          />
        )
      })}
    </Svg>
  )
}

function writeLeafPlace({ x, y, turn, scale }: WreathLeaf) {
  return `translate(${x} ${y}) rotate(${turn}) scale(${scale})`
}

// With an entrance the leaves light up from the bottom.
// Null is an app that chose no entrance, so the badge comes in the usual way.
function pickFirstRating(entrance: EntrancePreset | null, rating: number) {
  if (entrance == 'none') {
    return rating
  }

  return 0
}

function pickColors(variant: RatingBadgeVariant, design: Design): BadgeColors {
  switch (variant) {
    case 'dark':
      return {
        branch: design.primaryInk,
        words: design.foreground,
        quietWords: design.mutedForeground,
      }

    case 'light':
      return {
        branch: design.background,
        words: design.background,
        quietWords: design.border,
      }
  }
}

function pickMeasures(size: RatingSize) {
  switch (size) {
    case 'sm':
      return { branchHeight: 72, numberSize: 24 }

    case 'md':
      return { branchHeight: 88, numberSize: 32 }

    case 'lg':
      return { branchHeight: 104, numberSize: 40 }

    case 'xl':
      return { branchHeight: 124, numberSize: 52 }
  }
}

const LEAVES = listLeaves()
const UNLIT = 0.16
const ONE_DECIMAL = { minimumFractionDigits: 1, maximumFractionDigits: 1 }

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      maxWidth: '100%',
      gap: design.actionGap,
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    middle: {
      flexShrink: 1,
      alignItems: 'center',
    },
    number: {
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.5,
    },
    title: {
      fontSize: design.labelSize,
      fontWeight: '600',
      lineHeight: Math.round(design.labelSize * 1.4),
      textAlign: 'center',
    },
    description: {
      fontSize: design.labelSize - 1,
      lineHeight: Math.round(design.labelSize * 1.35),
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
