import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import {
  NumberTicker,
  type NumberTickerSize,
  writeWithCommas,
} from 'touchmade/number-ticker'

import copy from '@/copy/number-ticker.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface ChangingNumberProps {
  numbers: readonly number[]
  format?: (value: number) => string
  size?: NumberTickerSize
}

const movingEffects = [
  'roll',
  'slide',
  'flip',
  'fade',
  'bounce',
  'count',
] as const

const effectPrices = [1240.5, 1318, 986.25]

export function NumberTickerExamples() {
  const [priceIndex, setPriceIndex] = useState(0)

  function showNextPrice() {
    setPriceIndex((priceIndex + 1) % effectPrices.length)
  }

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.effectsNote} title={copy.effectsTitle}>
        {movingEffects.map(function showEffect(effect) {
          return (
            <ExampleCase
              api={`${copy.effectsApi}="${effect}"`}
              key={effect}
              name={copy.effectNames[effect]}
              span="third"
            >
              <NumberTicker
                format={writeEuros}
                numberEffect={effect}
                style={styles.centered}
                value={effectPrices[priceIndex] ?? 0}
              />
            </ExampleCase>
          )
        })}

        <View style={styles.effectButton}>
          <Button
            entrance="none"
            label={copy.effectsNext}
            onPress={showNextPrice}
            size="sm"
            variant="outline"
          />
        </View>
      </ExampleGroup>

      <ExampleGroup note={copy.formatsNote} title={copy.formatsTitle}>
        <ExampleCase api={copy.priceApi} name={copy.priceName} span="third">
          <ChangingNumber format={writePrice} numbers={[89.5, 104.9, 79]} />
        </ExampleCase>

        <ExampleCase api={copy.shareApi} name={copy.shareName} span="third">
          <ChangingNumber format={writeShare} numbers={[64, 71, 100]} />
        </ExampleCase>

        <ExampleCase api={copy.balanceApi} name={copy.balanceName} span="third">
          <ChangingNumber numbers={[-1240, -985, 310]} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="third">
          <ChangingNumber numbers={[1204, 1377, 1409]} size="sm" />
        </ExampleCase>

        <ExampleCase api={copy.mediumApi} name={copy.mediumName} span="third">
          <ChangingNumber numbers={[8650, 9120, 10400]} size="md" />
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="third">
          <ChangingNumber numbers={[312, 298, 340]} size="lg" />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function ChangingNumber({ numbers, ...ticker }: ChangingNumberProps) {
  const [shownIndex, setShownIndex] = useState(0)

  function showNextNumber() {
    setShownIndex((shownIndex + 1) % numbers.length)
  }

  return (
    <View style={styles.sample}>
      <View>
        <NumberTicker value={numbers[shownIndex] ?? 0} {...ticker} />
      </View>

      <Button
        entrance="none"
        label={copy.next}
        onPress={showNextNumber}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

function writePrice(price: number): string {
  return `$${price.toFixed(2)}`
}

function writeEuros(price: number): string {
  const cents = String(Math.round((price % 1) * 100)).padStart(2, '0')

  return `€${writeWithCommas(Math.floor(price))}.${cents}`
}

function writeShare(share: number): string {
  return `${share}%`
}

const styles = StyleSheet.create({
  sample: {
    alignItems: 'center',
    gap: 16,
  },
  centered: {
    alignSelf: 'center',
  },
  effectButton: {
    width: '100%',
    alignItems: 'center',
    paddingTop: 12,
  },
})
