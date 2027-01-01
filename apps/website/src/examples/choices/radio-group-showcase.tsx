import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { RadioGroup, RadioGroupItem } from 'touchmade/radio-group'

import copy from '@/copy/radio-group.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function RadioGroupShowcase() {
  const [shippingName, setShippingName] = useState('Standard')
  const chosenShipping = copy.showcaseShipping.find(
    function isChosen(shipping) {
      return shipping.name == shippingName
    },
  )

  return (
    <ShowcaseSheet>
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

      <RadioGroup
        entrance="none"
        style={styles.group}
        value={shippingName}
        onValueChange={setShippingName}
      >
        {copy.showcaseShipping.map(function showShipping(shipping) {
          return (
            <RadioGroupItem
              key={shipping.name}
              style={styles.choice}
              value={shipping.name}
            >
              <View style={styles.words}>
                <Text style={styles.label}>{shipping.name}</Text>
                <Text style={styles.line}>{shipping.arrives}</Text>
              </View>
              <Text style={styles.label}>{shipping.price}</Text>
            </RadioGroupItem>
          )
        })}
      </RadioGroup>

      <View style={styles.totalRow}>
        <Text style={styles.line}>{copy.showcaseTotal}</Text>
        <Text accessibilityLiveRegion="polite" style={styles.total}>
          {chosenShipping?.total}
        </Text>
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  group: {
    alignItems: 'stretch',
  },
  choice: {
    gap: 12,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  label: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  total: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
  },
})
