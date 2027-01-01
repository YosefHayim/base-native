import { StyleSheet } from 'react-native'
import { OrderSummary } from 'touchmade/order-summary'

import copy from '@/copy/order-summary.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { germanPotteryLines, potteryLines } from './order-summary-products'

// 15% of the $90.00 that a mug pair and a bowl cost.
const clayDiscount = {
  id: 'clay',
  label: copy.couponCode,
  savings: 1350,
}

const largeVoucher = {
  id: 'voucher',
  label: copy.voucher,
  savings: 20000,
}

const { pieces: germanPieces, ...germanWords } = copy.germanWords

const germanLabels = {
  ...germanWords,
  countPieces: function countInGerman(pieces: number) {
    return `${pieces} ${germanPieces}`
  },
}

export function OrderSummaryExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.foldNote} title={copy.foldTitle}>
        <ExampleCase api={copy.foldedApi} name={copy.foldedName} span="half">
          <OrderSummary
            currency="USD"
            delivery={600}
            folding="always"
            lines={potteryLines}
            locale={copy.locale}
            style={styles.order}
          />
        </ExampleCase>
        <ExampleCase api={copy.openApi} name={copy.openName} span="half">
          <OrderSummary
            currency="USD"
            delivery={600}
            folding="never"
            lines={potteryLines}
            locale={copy.locale}
            style={styles.order}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sumNote} title={copy.sumTitle}>
        <ExampleCase
          api={copy.discountApi}
          name={copy.discountName}
          span="half"
        >
          <OrderSummary
            currency="USD"
            delivery={0}
            discounts={[clayDiscount]}
            folding="never"
            lines={potteryLines.slice(0, 2)}
            locale={copy.locale}
            style={styles.order}
            tax={612}
          />
        </ExampleCase>
        <ExampleCase api={copy.germanApi} name={copy.germanName} span="half">
          <OrderSummary
            currency="EUR"
            delivery={490}
            folding="never"
            words={germanLabels}
            lines={germanPotteryLines}
            locale="de-DE"
            style={styles.order}
            tax={1434}
            taxIncluded
            title={copy.germanTitle}
          />
        </ExampleCase>
        <ExampleCase api={copy.pendingApi} name={copy.pendingName} span="half">
          <OrderSummary
            currency="USD"
            delivery={null}
            folding="never"
            lines={potteryLines.slice(1)}
            locale={copy.locale}
            style={styles.order}
          />
        </ExampleCase>
        <ExampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <OrderSummary
            currency="USD"
            delivery={600}
            discounts={[largeVoucher]}
            folding="never"
            lines={potteryLines.slice(1)}
            locale={copy.locale}
            style={styles.order}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  order: {
    width: '100%',
    maxWidth: 340,
  },
})
