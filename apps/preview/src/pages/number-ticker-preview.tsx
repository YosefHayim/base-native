import { Button } from 'base-native/button'
import { NumberTicker, type NumberTickerSize } from 'base-native/number-ticker'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/number-ticker.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface ChangingNumberProps {
  numbers: readonly number[]
  format?: (value: number) => string
  size?: NumberTickerSize
}

export function NumberTickerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.formatsNote} title={copy.formatsTitle}>
        <SampleCase api={copy.priceApi} name={copy.priceName} span="third">
          <ChangingNumber format={writePrice} numbers={[89.5, 104.9, 79]} />
        </SampleCase>

        <SampleCase api={copy.shareApi} name={copy.shareName} span="third">
          <ChangingNumber format={writeShare} numbers={[64, 71, 100]} />
        </SampleCase>

        <SampleCase api={copy.balanceApi} name={copy.balanceName} span="third">
          <ChangingNumber numbers={[-1240, -985, 310]} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <SampleCase api={copy.smallApi} name={copy.smallName} span="third">
          <ChangingNumber numbers={[1204, 1377, 1409]} size="sm" />
        </SampleCase>

        <SampleCase api={copy.mediumApi} name={copy.mediumName} span="third">
          <ChangingNumber numbers={[8650, 9120, 10400]} size="md" />
        </SampleCase>

        <SampleCase api={copy.largeApi} name={copy.largeName} span="third">
          <ChangingNumber numbers={[312, 298, 340]} size="lg" />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function ChangingNumber({ numbers, ...ticker }: ChangingNumberProps) {
  const [shownIndex, setShownIndex] = useState(0)

  function showNextNumber() {
    setShownIndex((shownIndex + 1) % numbers.length)
  }

  return (
    <View style={looks.sample}>
      <View>
        <NumberTicker value={numbers[shownIndex] ?? 0} {...ticker} />
      </View>

      <Button
        entrance="none"
        label={copy.next}
        onPress={showNextNumber}
        size="small"
        variant="outline"
      />
    </View>
  )
}

function writePrice(price: number): string {
  return `$${price.toFixed(2)}`
}

function writeShare(share: number): string {
  return `${share}%`
}

const looks = StyleSheet.create({
  sample: {
    alignItems: 'center',
    gap: 16,
  },
})
