import { design } from 'base-native/design'
import { RadioGroup, RadioGroupItem } from 'base-native/radio-group'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/radio-group.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function RadioGroupShowcase() {
  const [shippingName, setShippingName] = useState('Standard')
  const chosenShipping = copy.showcaseShipping.find(
    function isChosen(shipping) {
      return shipping.name == shippingName
    },
  )

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <RadioGroup
        entrance="none"
        style={looks.group}
        value={shippingName}
        onValueChange={setShippingName}
      >
        {copy.showcaseShipping.map(function showShipping(shipping) {
          return (
            <RadioGroupItem
              key={shipping.name}
              style={looks.choice}
              value={shipping.name}
            >
              <View style={looks.words}>
                <Text style={looks.label}>{shipping.name}</Text>
                <Text style={looks.line}>{shipping.arrives}</Text>
              </View>
              <Text style={looks.label}>{shipping.price}</Text>
            </RadioGroupItem>
          )
        })}
      </RadioGroup>

      <View style={looks.totalRow}>
        <Text style={looks.line}>{copy.showcaseTotal}</Text>
        <Text accessibilityLiveRegion="polite" style={looks.total}>
          {chosenShipping?.total}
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
