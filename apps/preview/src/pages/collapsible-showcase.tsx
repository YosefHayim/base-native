import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from 'base-native/collapsible'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/collapsible.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function CollapsibleShowcase() {
  const [isOpen, setIsOpen] = useState(false)
  const triggerLabel = pickTriggerLabel(isOpen)

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <Collapsible entrance="none" onOpenChange={setIsOpen} open={isOpen}>
        <Charge amount={copy.showcaseFoodAmount} name={copy.showcaseFood} />

        <CollapsibleContent style={looks.charges}>
          {copy.showcaseCharges.map(showCharge)}
        </CollapsibleContent>

        <CollapsibleTrigger>
          <Text style={looks.trigger}>{triggerLabel}</Text>
        </CollapsibleTrigger>
      </Collapsible>

      <View style={looks.total}>
        <Text style={looks.totalWords}>{copy.showcaseTotal}</Text>
        <Text style={looks.totalWords}>{copy.showcaseTotalAmount}</Text>
      </View>
    </ShowcaseSheet>
  )
}

function Charge({ name, amount }: { name: string; amount: string }) {
  return (
    <View style={looks.charge}>
      <Text style={looks.name}>{name}</Text>
      <Text style={looks.amount}>{amount}</Text>
    </View>
  )
}

function showCharge(charge: { name: string; amount: string }) {
  return <Charge amount={charge.amount} key={charge.name} name={charge.name} />
}

function pickTriggerLabel(isOpen: boolean) {
  if (isOpen) {
    return copy.showcaseHide
  }

  return copy.showcaseShow
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  charges: {
    gap: 4,
  },
  charge: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  name: {
    flexShrink: 1,
    color: design.mutedForeground,
    fontSize: 14,
  },
  amount: {
    color: design.foreground,
    fontSize: 14,
  },
  trigger: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  total: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  totalWords: {
    color: design.foreground,
    fontSize: 16,
    fontWeight: '600',
  },
})
