import { RatingBadge } from 'base-native/rating-badge'
import { RatingStars } from 'base-native/rating-stars'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/rating.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const DARK_BADGE = 'dark' as const
const LIGHT_BADGE = 'light' as const
const NO_ENTRANCE = 'none' as const
const FULL_SCORE = 5

type BadgeKind = typeof DARK_BADGE | typeof LIGHT_BADGE

interface StarCase {
  api: string
  caption: string
  name: string
  score: number
}

interface BadgeCase {
  api: string
  kind: BadgeKind
  name: string
}

interface StarSampleProps {
  caption: string
  score: number
}

interface BadgeSampleProps {
  kind: BadgeKind
}

const emptyScore = 0
const partialScore = 3.5

const STAR_CASES: readonly StarCase[] = [
  {
    api: copy.emptyApi,
    caption: copy.empty,
    name: copy.empty,
    score: emptyScore,
  },
  {
    api: copy.partialApi,
    caption: copy.partial,
    name: copy.partial,
    score: partialScore,
  },
  {
    api: copy.fullApi,
    caption: copy.full,
    name: copy.full,
    score: FULL_SCORE,
  },
]

const BADGE_CASES: readonly BadgeCase[] = [
  { api: copy.darkApi, kind: DARK_BADGE, name: copy.darkName },
  { api: copy.lightApi, kind: LIGHT_BADGE, name: copy.light },
]

function StarSample({ caption, score }: StarSampleProps) {
  return (
    <View style={looks.cell}>
      <RatingStars entrance={NO_ENTRANCE} value={score} />
      <Text style={looks.caption}>{caption}</Text>
    </View>
  )
}

function BadgeSample({ kind }: BadgeSampleProps) {
  const isLight = kind == LIGHT_BADGE

  if (isLight) {
    return (
      <View style={looks.darkPlate}>
        <RatingBadge
          entrance={NO_ENTRANCE}
          subtitle={copy.badgeSubtitle}
          title={copy.badgeTitle}
          tone={LIGHT_BADGE}
          value={FULL_SCORE}
        />
        <Text style={looks.lightCaption}>{copy.light}</Text>
      </View>
    )
  }

  return (
    <RatingBadge
      entrance={NO_ENTRANCE}
      subtitle={copy.badgeSubtitle}
      title={copy.badgeTitle}
      value={FULL_SCORE}
    />
  )
}

function showStarCase(starCase: StarCase) {
  return (
    <SampleCase
      key={starCase.name}
      api={starCase.api}
      name={starCase.name}
      span="third"
    >
      <StarSample caption={starCase.caption} score={starCase.score} />
    </SampleCase>
  )
}

function showBadgeCase(badgeCase: BadgeCase) {
  return (
    <SampleCase
      key={badgeCase.kind}
      api={badgeCase.api}
      name={badgeCase.name}
      span="half"
    >
      <BadgeSample kind={badgeCase.kind} />
    </SampleCase>
  )
}

export function RatingPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.starsNote} title={copy.starsTitle}>
        {STAR_CASES.map(showStarCase)}
      </SampleGroup>

      <SampleGroup note={copy.badgesNote} title={copy.badgesTitle}>
        {BADGE_CASES.map(showBadgeCase)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  cell: {
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  darkPlate: {
    alignSelf: 'flex-start',
    gap: theme.captionGap,
    padding: theme.dialogGap,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.foreground,
  },
  lightCaption: {
    color: theme.background,
    fontSize: theme.labelSize,
  },
})
