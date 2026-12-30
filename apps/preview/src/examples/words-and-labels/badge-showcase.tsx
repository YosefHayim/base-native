import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Badge, type BadgeVariant } from 'touchmade/badge'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import copy from '@/copy/badge.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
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
    <View style={styles.order}>
      <View style={styles.heading}>
        <Text style={styles.name}>{order.name}</Text>
        <Badge entrance="none" variant={stage.variant}>
          {stage.label}
        </Badge>
      </View>

      <Text style={styles.line}>{order.line}</Text>

      <View style={styles.action}>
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

const styles = StyleSheet.create({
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
