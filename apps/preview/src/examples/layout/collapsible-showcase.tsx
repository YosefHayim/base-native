import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from 'touchmade/collapsible'
import { design } from 'touchmade/design'

import copy from '@/copy/collapsible.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function CollapsibleShowcase() {
  const [isOpen, setIsOpen] = useState(false)
  const triggerLabel = pickTriggerLabel(isOpen)

  return (
    <ShowcaseSheet>
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

      <Collapsible entrance="none" onOpenChange={setIsOpen} open={isOpen}>
        <Charge amount={copy.showcaseFoodAmount} name={copy.showcaseFood} />

        <CollapsibleContent style={styles.charges}>
          {copy.showcaseCharges.map(showCharge)}
        </CollapsibleContent>

        <CollapsibleTrigger>
          <Text style={styles.trigger}>{triggerLabel}</Text>
        </CollapsibleTrigger>
      </Collapsible>

      <View style={styles.total}>
        <Text style={styles.totalWords}>{copy.showcaseTotal}</Text>
        <Text style={styles.totalWords}>{copy.showcaseTotalAmount}</Text>
      </View>
    </ShowcaseSheet>
  )
}

function Charge({ name, amount }: { name: string; amount: string }) {
  return (
    <View style={styles.charge}>
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.amount}>{amount}</Text>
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

const styles = StyleSheet.create({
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
