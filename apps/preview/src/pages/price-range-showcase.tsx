import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  countInRange,
  PriceRange,
  type PriceRangeValue,
} from 'touchmade/price-range'

import copy from '@/copy/price-range.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const limits = { min: 40, max: 440 }
const allPrices: PriceRangeValue = [limits.min, limits.max]

export function PriceRangeShowcase() {
  const [prices, setPrices] = useState<PriceRangeValue>([90, 210])
  const stayCount = countInRange(copy.showcaseCounts, prices, limits)

  function showAllPrices() {
    setPrices(allPrices)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <PriceRange
        counts={copy.showcaseCounts}
        entrance="none"
        formatValue={writePrice}
        words={{
          highestPrice: copy.highestLabel,
          lowestPrice: copy.lowestLabel,
        }}
        label={copy.showcaseLabel}
        max={limits.max}
        min={limits.min}
        onValueChange={setPrices}
        openEnded
        step={10}
        value={prices}
      />

      <View style={looks.answers}>
        <Button
          entrance="none"
          label={copy.showcaseReset}
          onPress={showAllPrices}
          variant="ghost"
        />
        <Button
          disabled={stayCount == 0}
          entrance="none"
          label={`${copy.showcaseShow} ${stayCount} ${copy.showcaseStays}`}
          style={looks.show}
        />
      </View>
    </ShowcaseSheet>
  )
}

export function writePrice(price: number) {
  return `${copy.currency}${price.toLocaleString('en')}`
}

const looks = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  answers: {
    flexDirection: 'row',
    gap: 8,
  },
  show: {
    flex: 1,
  },
})
