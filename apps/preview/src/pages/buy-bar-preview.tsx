import { StyleSheet, View } from 'react-native'
import { BuyBar } from 'touchmade/buy-bar'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/buy-bar.json'
import { exampleApp } from '@/docs/example-app'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const hebrewLabels = {
  ...copy.hebrewWords,
  limit: function writeLimit(count: number) {
    return copy.hebrewLimit.replace('{count}', String(count))
  },
}

const bowl = {
  currency: 'USD',
  locale: copy.locale,
  price: 3800,
  onBuy: exampleApp.saysYes,
}

export function BuyBarPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.buyNote} title={copy.buyTitle}>
        <SampleCase api={copy.plainApi} name={copy.plainName} span="half">
          <BuyBar {...bowl} />
        </SampleCase>
        <SampleCase api={copy.saleApi} name={copy.saleName} span="half">
          <BuyBar {...bowl} defaultAmount={2} priceBefore={4800} />
        </SampleCase>
        <SampleCase api={copy.limitApi} name={copy.limitName} span="half">
          <BuyBar
            {...bowl}
            amountInCart={1}
            defaultAmount={2}
            limitPerCustomer={3}
          />
        </SampleCase>
        <SampleCase api={copy.fewApi} name={copy.fewName} span="half">
          <BuyBar {...bowl} inStock={2} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.stoppedNote} title={copy.stoppedTitle}>
        <SampleCase api={copy.soldOutApi} name={copy.soldOutName} span="half">
          <BuyBar {...bowl} inStock={0} onTellMe={exampleApp.saysYes} />
        </SampleCase>
        <SampleCase api={copy.closedApi} name={copy.closedName} span="half">
          <BuyBar {...bowl} inStock={0} />
        </SampleCase>
        <SampleCase api={copy.cartApi} name={copy.cartName} span="half">
          <BuyBar {...bowl} amountInCart={2} limitPerCustomer={2} />
        </SampleCase>
        <SampleCase api={copy.failApi} name={copy.failName} span="half">
          <BuyBar {...bowl} onBuy={exampleApp.losesConnection} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.placeNote} title={copy.placeTitle}>
        <SampleCase api={copy.phoneApi} name={copy.phoneName} span="half">
          <BuyBar {...bowl} bottomInset={34} />
        </SampleCase>
        <SampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={looks.wide}>
            <DirectionProvider direction="rtl">
              <BuyBar
                {...bowl}
                currency="ILS"
                defaultAmount={2}
                labels={hebrewLabels}
                limitPerCustomer={2}
                locale="he-IL"
                priceBefore={4800}
              />
            </DirectionProvider>
          </View>
        </SampleCase>
        <SampleCase api={copy.wideApi} name={copy.wideName} span="full">
          <BuyBar {...bowl} priceBefore={4800} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  wide: {
    alignSelf: 'stretch',
  },
})
