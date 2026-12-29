import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { RatingBadge } from 'touchmade/rating-badge'
import { RatingStars } from 'touchmade/rating-stars'
import copy from '@/copy/rating.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const DARK_BADGE = 'dark' as const
const LIGHT_BADGE = 'light' as const
const NO_ENTRANCE = 'none' as const
const FULL_SCORE = 5
const NEARLY_FULL_SCORE = 4.8
const PARTLY_LIT_SCORE = 3.4

type BadgeKind = typeof DARK_BADGE | typeof LIGHT_BADGE

interface StarCase {
  api: string
  name: string
  score: number
}

interface BadgeCase {
  api: string
  kind: BadgeKind
  name: string
}

interface GivenStarsProps {
  start: number
  step: 0.5 | 1
  disabled?: boolean
}

interface BadgeExampleProps {
  kind: BadgeKind
}

const emptyScore = 0
const partialScore = 3.5

const STAR_CASES: readonly StarCase[] = [
  { api: copy.emptyApi, name: copy.empty, score: emptyScore },
  { api: copy.partialApi, name: copy.partial, score: partialScore },
  { api: copy.fullApi, name: copy.full, score: FULL_SCORE },
]

const BADGE_CASES: readonly BadgeCase[] = [
  { api: copy.darkApi, kind: DARK_BADGE, name: copy.darkName },
  { api: copy.lightApi, kind: LIGHT_BADGE, name: copy.light },
]

function BadgeExample({ kind }: BadgeExampleProps) {
  const isLight = kind == LIGHT_BADGE

  if (isLight) {
    return (
      <View style={looks.darkPlate}>
        <RatingBadge
          entrance={NO_ENTRANCE}
          description={copy.badgeSubtitle}
          title={copy.badgeTitle}
          variant={LIGHT_BADGE}
          value={PARTLY_LIT_SCORE}
        />
      </View>
    )
  }

  return (
    <RatingBadge
      entrance={NO_ENTRANCE}
      description={copy.badgeSubtitle}
      title={copy.badgeTitle}
      value={NEARLY_FULL_SCORE}
    />
  )
}

function GivenStars({ start, step, disabled = false }: GivenStarsProps) {
  const [rating, setRating] = useState(start)

  return (
    <RatingStars
      disabled={disabled}
      entrance={NO_ENTRANCE}
      label={copy.showcaseQuestion}
      onValueChange={setRating}
      size="xl"
      step={step}
      value={rating}
    />
  )
}

function showStarCase(starCase: StarCase) {
  return (
    <ExampleCase
      key={starCase.name}
      api={starCase.api}
      name={starCase.name}
      span="third"
    >
      <RatingStars entrance={NO_ENTRANCE} value={starCase.score} />
    </ExampleCase>
  )
}

function showBadgeCase(badgeCase: BadgeCase) {
  return (
    <ExampleCase
      key={badgeCase.kind}
      api={badgeCase.api}
      name={badgeCase.name}
      span="half"
    >
      <BadgeExample kind={badgeCase.kind} />
    </ExampleCase>
  )
}

export function RatingExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.starsNote} title={copy.starsTitle}>
        {STAR_CASES.map(showStarCase)}
      </ExampleGroup>

      <ExampleGroup note={copy.inputNote} title={copy.inputTitle}>
        <ExampleCase api={copy.wholeApi} name={copy.wholeName} span="third">
          <GivenStars start={3} step={1} />
        </ExampleCase>

        <ExampleCase api={copy.halfApi} name={copy.halfName} span="third">
          <GivenStars start={3.5} step={0.5} />
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="third"
        >
          <GivenStars disabled={true} start={4} step={1} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.badgesNote} title={copy.badgesTitle}>
        {BADGE_CASES.map(showBadgeCase)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

const looks = StyleSheet.create({
  darkPlate: {
    padding: design.dialogGap,
    borderRadius: design.radiusMedium,
    backgroundColor: design.foreground,
  },
})
