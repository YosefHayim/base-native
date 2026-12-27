import { Badge, type BadgeVariant } from 'base-native/badge'
import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/badge.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface Order {
  name: string
  line: string
  startStage: number
}

interface Stage {
  label: string
  variant: BadgeVariant
  nextStep: string
}

const STAGES: readonly Stage[] = [
  {
    label: copy.showcaseBaking,
    variant: 'secondary',
    nextStep: copy.showcaseMarkReady,
  },
  {
    label: copy.showcaseReady,
    variant: 'primary',
    nextStep: copy.showcaseHandOver,
  },
  {
    label: copy.showcaseCollected,
    variant: 'outline',
    nextStep: copy.showcaseStartAgain,
  },
]

function showOrder(order: Order) {
  return <OrderRow key={order.name} order={order} />
}

export function BadgeShowcase() {
  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>
      {copy.showcaseOrders.map(showOrder)}
    </ShowcaseSheet>
  )
}

function OrderRow({ order }: { order: Order }) {
  const [stageNumber, setStageNumber] = useState(order.startStage)
  const stage = STAGES[stageNumber]

  function moveToNextStage() {
    const nextNumber = (stageNumber + 1) % STAGES.length

    setStageNumber(nextNumber)
  }

  if (stage == null) {
    return null
  }

  return (
    <View style={looks.order}>
      <View style={looks.heading}>
        <Text style={looks.name}>{order.name}</Text>
        <Badge entrance="none" variant={stage.variant}>
          {stage.label}
        </Badge>
      </View>

      <Text style={looks.line}>{order.line}</Text>

      <View style={looks.action}>
        <Button
          entrance="none"
          label={stage.nextStep}
          onPress={moveToNextStage}
          size="sm"
          variant="outline"
        />
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  order: {
    gap: 6,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  name: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  action: {
    alignItems: 'flex-start',
    paddingTop: 4,
  },
})
