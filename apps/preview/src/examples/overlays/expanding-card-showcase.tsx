import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  ExpandingCard,
  type ExpandingCardLayout,
} from 'touchmade/expanding-card'

import copy from '@/copy/expanding-card.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

import { MadeiraPicture, type MadeiraPlace } from './expanding-card-pictures'

type Walk = (typeof copy.walks)[MadeiraPlace]

interface WalkCardProps {
  layout: ExpandingCardLayout
  place: MadeiraPlace
}

interface WalkDetailsProps {
  isPlanned: boolean
  onPlanChange: () => void
  walk: Walk
}

export function ExpandingCardShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <View style={styles.walks}>
        <WalkCard layout="column" place="waterfall" />
        <WalkCard layout="row" place="peaks" />
        <WalkCard layout="row" place="headland" />
      </View>
    </ShowcaseSheet>
  )
}

function WalkCard({ layout, place }: WalkCardProps) {
  const [isPlanned, setIsPlanned] = useState(false)
  const walk = copy.walks[place]

  function changePlan() {
    setIsPlanned(isPlanned == false)
  }

  return (
    <ExpandingCard
      words={{ close: copy.close }}
      description={describeWalk(walk, isPlanned)}
      layout={layout}
      picture={<MadeiraPicture place={place} />}
      title={walk.title}
    >
      <WalkDetails
        isPlanned={isPlanned}
        onPlanChange={changePlan}
        walk={walk}
      />
    </ExpandingCard>
  )
}

function WalkDetails({ isPlanned, onPlanChange, walk }: WalkDetailsProps) {
  return (
    <View style={styles.details}>
      <View style={styles.facts}>
        {walk.facts.map(function showFact(fact) {
          return (
            <View key={fact.label} style={styles.fact}>
              <Text style={styles.factAmount}>{fact.amount}</Text>
              <Text style={styles.line}>{fact.label}</Text>
            </View>
          )
        })}
      </View>

      <PlanButton isPlanned={isPlanned} onPress={onPlanChange} />

      <Text style={styles.lead}>{walk.lead}</Text>

      {walk.parts.map(function showPart(part) {
        return (
          <View key={part.title} style={styles.part}>
            <Text style={styles.partTitle}>{part.title}</Text>
            <Text style={styles.words}>{part.words}</Text>
          </View>
        )
      })}
    </View>
  )
}

interface PlanButtonProps {
  isPlanned: boolean
  onPress: () => void
}

function PlanButton({ isPlanned, onPress }: PlanButtonProps) {
  if (isPlanned) {
    return (
      <Button
        entrance="none"
        label={copy.removePlan}
        onPress={onPress}
        variant="outline"
      />
    )
  }

  return <Button entrance="none" label={copy.plan} onPress={onPress} />
}

function describeWalk(walk: Walk, isPlanned: boolean) {
  if (isPlanned) {
    return copy.planned
  }

  return walk.description
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  walks: {
    gap: 12,
  },
  details: {
    gap: 24,
  },
  facts: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: design.border,
  },
  fact: {
    flex: 1,
    gap: 2,
  },
  factAmount: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.3,
  },
  lead: {
    color: design.foreground,
    fontSize: 17,
    lineHeight: 26,
  },
  part: {
    gap: 6,
  },
  partTitle: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
  words: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 23,
  },
})
