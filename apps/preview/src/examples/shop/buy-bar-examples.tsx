import { StyleSheet, View } from 'react-native'
import { BuyBar } from 'touchmade/buy-bar'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/buy-bar.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { exampleApp } from '@/docs/example-apps/example-app'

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

export function BuyBarExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.buyNote} title={copy.buyTitle}>
        <ExampleCase api={copy.plainApi} name={copy.plainName} span="half">
          <BuyBar {...bowl} />
        </ExampleCase>
        <ExampleCase api={copy.saleApi} name={copy.saleName} span="half">
          <BuyBar {...bowl} defaultAmount={2} priceBefore={4800} />
        </ExampleCase>
        <ExampleCase api={copy.limitApi} name={copy.limitName} span="half">
          <BuyBar
            {...bowl}
            amountInCart={1}
            defaultAmount={2}
            limitPerCustomer={3}
          />
        </ExampleCase>
        <ExampleCase api={copy.fewApi} name={copy.fewName} span="half">
          <BuyBar {...bowl} inStock={2} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stoppedNote} title={copy.stoppedTitle}>
        <ExampleCase api={copy.soldOutApi} name={copy.soldOutName} span="half">
          <BuyBar {...bowl} inStock={0} onTellMe={exampleApp.saysYes} />
        </ExampleCase>
        <ExampleCase api={copy.closedApi} name={copy.closedName} span="half">
          <BuyBar {...bowl} inStock={0} />
        </ExampleCase>
        <ExampleCase api={copy.cartApi} name={copy.cartName} span="half">
          <BuyBar {...bowl} amountInCart={2} limitPerCustomer={2} />
        </ExampleCase>
        <ExampleCase api={copy.failApi} name={copy.failName} span="half">
          <BuyBar {...bowl} onBuy={exampleApp.losesConnection} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.placeNote} title={copy.placeTitle}>
        <ExampleCase api={copy.phoneApi} name={copy.phoneName} span="half">
          <BuyBar {...bowl} bottomInset={34} />
        </ExampleCase>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={styles.wide}>
            <DirectionProvider direction="rtl">
              <BuyBar
                {...bowl}
                currency="ILS"
                defaultAmount={2}
                words={hebrewLabels}
                limitPerCustomer={2}
                locale="he-IL"
                priceBefore={4800}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
        <ExampleCase api={copy.wideApi} name={copy.wideName} span="full">
          <BuyBar {...bowl} priceBefore={4800} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  wide: {
    alignSelf: 'stretch',
  },
})
