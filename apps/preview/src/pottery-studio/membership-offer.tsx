import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { Card } from 'touchmade/card'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { Icon } from 'touchmade/icon'
import { Text } from 'touchmade/text'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import copy from '@/copy/pottery-studio.json'

export function MembershipOffer() {
  const styles = useStyles(createStyles)
  const [payment, setPayment] = useState('monthly')

  function handlePaymentChange(chosenPayment: string) {
    // Pressing the chosen one again would leave the card without a price.
    if (chosenPayment != '') {
      setPayment(chosenPayment)
    }
  }

  return (
    <Card entrance="none" style={styles.card}>
      <View>
        <Text style={styles.title}>{copy.memberTitle}</Text>
        <Text style={styles.line}>{copy.memberLine}</Text>
      </View>

      <View style={styles.panel}>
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

      <View style={styles.price}>
        {payment == 'monthly' && (
          <Price amount={copy.monthlyPrice} note={copy.monthlyNote} />
        )}
        {payment == 'yearly' && (
          <Price amount={copy.yearlyPrice} note={copy.yearlyNote} />
        )}
      </View>

      <View style={styles.parts}>
        {copy.memberParts.map(function showPart(part) {
          return (
            <View key={part} style={styles.part}>
              <Icon
                color="primaryForeground"
                height={16}
                name="check"
                width={16}
              />
              <Text style={styles.partName}>{part}</Text>
            </View>
          )
        })}
      </View>

      <Button
        entrance="none"
        label={copy.memberJoin}
        style={styles.join}
        variant="secondary"
      />
    </Card>
  )
}

function Price({ amount, note }: { amount: string; note: string }) {
  const styles = useStyles(createStyles)

  return (
    <>
      <Text style={styles.amount}>{amount}</Text>
      <Text style={styles.line}>{note}</Text>
    </>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    card: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    join: {
      outlineColor: design.primaryForeground,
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

  return styles
}

prepareStyles(createStyles)
