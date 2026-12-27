import { Button } from 'base-native/button'
import { Card } from 'base-native/card'
import { Icon } from 'base-native/icon'
import { Text } from 'base-native/text'
import type { Theme } from 'base-native/theme'
import { prepareLooks, useLooks } from 'base-native/theme-provider'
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

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    card: {
      borderColor: theme.primary,
      backgroundColor: theme.primary,
    },
    title: {
      color: theme.primaryForeground,
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    line: {
      color: theme.primarySoftForeground,
      fontSize: theme.labelSize,
    },
    price: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: theme.actionGap,
    },
    amount: {
      color: theme.primaryForeground,
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
      letterSpacing: -0.6,
    },
    parts: {
      gap: theme.actionGap,
    },
    part: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    partName: {
      color: theme.primaryForeground,
      fontSize: theme.labelSize,
    },
    panel: {
      alignSelf: 'flex-start',
      padding: 4,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.background,
    },
  })

  return looks
}

prepareLooks(describeLooks)
