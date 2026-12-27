import { Button } from 'base-native/button'
import { Card } from 'base-native/card'
import type { Design } from 'base-native/design'
import { prepareLooks, useLooks } from 'base-native/design-provider'
import { Icon } from 'base-native/icon'
import { Text } from 'base-native/text'
import { ToggleGroup, ToggleGroupItem } from 'base-native/toggle-group'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/pottery-studio.json'

export function MembershipOffer() {
  const looks = useLooks(describeLooks)
  const [payment, setPayment] = useState('monthly')

  function handlePaymentChange(chosenPayment: string) {
    // Pressing the chosen one again would leave the card without a price.
    if (chosenPayment != '') {
      setPayment(chosenPayment)
    }
  }

  return (
    <Card entrance="none" style={looks.card}>
      <View>
        <Text style={looks.title}>{copy.memberTitle}</Text>
        <Text style={looks.line}>{copy.memberLine}</Text>
      </View>

      <View style={looks.panel}>
        <ToggleGroup
          entrance="none"
          size="sm"
          type="single"
          value={payment}
          onValueChange={handlePaymentChange}
        >
          <ToggleGroupItem value="monthly">{copy.monthly}</ToggleGroupItem>
          <ToggleGroupItem value="yearly">{copy.yearly}</ToggleGroupItem>
        </ToggleGroup>
      </View>

      <View style={looks.price}>
        {payment == 'monthly' && (
          <Price amount={copy.monthlyPrice} note={copy.monthlyNote} />
        )}
        {payment == 'yearly' && (
          <Price amount={copy.yearlyPrice} note={copy.yearlyNote} />
        )}
      </View>

      <View style={looks.parts}>
        {copy.memberParts.map(function showPart(part) {
          return (
            <View key={part} style={looks.part}>
              <Icon
                color="primaryForeground"
                height={16}
                name="check"
                width={16}
              />
              <Text style={looks.partName}>{part}</Text>
            </View>
          )
        })}
      </View>

      <Button entrance="none" label={copy.memberJoin} variant="secondary" />
    </Card>
  )
}

function Price({ amount, note }: { amount: string; note: string }) {
  const looks = useLooks(describeLooks)

  return (
    <>
      <Text style={looks.amount}>{amount}</Text>
      <Text style={looks.line}>{note}</Text>
    </>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    card: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    title: {
      color: design.primaryForeground,
      fontSize: design.titleSize,
      fontWeight: '600',
    },
    line: {
      color: design.primarySoftForeground,
      fontSize: design.labelSize,
    },
    price: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: design.actionGap,
    },
    amount: {
      color: design.primaryForeground,
      fontSize: design.pageTitleSize,
      fontWeight: '600',
      letterSpacing: -0.6,
    },
    parts: {
      gap: design.actionGap,
    },
    part: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    partName: {
      color: design.primaryForeground,
      fontSize: design.labelSize,
    },
    panel: {
      alignSelf: 'flex-start',
      padding: 4,
      borderRadius: design.radiusLarge,
      backgroundColor: design.background,
    },
  })

  return looks
}

prepareLooks(describeLooks)
