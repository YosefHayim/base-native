import { ChoiceCardGroup } from 'base-native/choice-card'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/choice-card.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const planChoices = copy.plans.map(describePlan)
const extraChoices = copy.extras.map(describeExtra)

function describePlan(plan: (typeof copy.plans)[number]) {
  return {
    id: plan.id,
    title: plan.title,
    description: plan.description,
    detail: `€${plan.price}`,
    detailNote: copy.monthly,
  }
}

function describeExtra(extra: (typeof copy.extras)[number]) {
  return {
    id: extra.id,
    title: extra.title,
    description: extra.description,
    detail: `+€${extra.price}`,
  }
}

export function ChoiceCardShowcase() {
  const [planId, setPlanId] = useState('everyday')
  const [extraIds, setExtraIds] = useState<string[]>([])

  const chosenOffers = [...copy.plans, ...copy.extras].filter(
    function isChosen(offer) {
      return offer.id == planId || extraIds.includes(offer.id)
    },
  )
  let total = 0

  for (const offer of chosenOffers) {
    total += offer.price
  }

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <ChoiceCardGroup
        choices={planChoices}
        label={copy.planLabel}
        value={planId}
        onValueChange={setPlanId}
      />

      <View style={looks.extras}>
        <Text style={looks.line}>{copy.extrasLabel}</Text>
        <ChoiceCardGroup
          choices={extraChoices}
          label={copy.extrasLabel}
          type="multiple"
          value={extraIds}
          onValueChange={setExtraIds}
        />
      </View>

      <View style={looks.total}>
        <Text style={looks.line}>{copy.total}</Text>
        <Text aria-live="polite" style={looks.sum}>
          {`€${total}`}
        </Text>
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  extras: {
    gap: 8,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  total: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderColor: design.border,
  },
  sum: {
    color: design.foreground,
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: -0.8,
    fontVariant: ['tabular-nums'],
  },
})
