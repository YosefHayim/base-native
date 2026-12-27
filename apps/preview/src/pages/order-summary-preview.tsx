import { OrderSummary } from 'base-native/order-summary'
import { StyleSheet } from 'react-native'

import copy from '@/copy/order-summary.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

export function OrderSummaryPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.foldNote} title={copy.foldTitle}>
        <SampleCase api={copy.foldedApi} name={copy.foldedName} span="half">
          <OrderSummary
            currency="USD"
            delivery={600}
            folding="always"
            lines={potteryLines}
            locale={copy.locale}
            style={looks.order}
          />
        </SampleCase>
        <SampleCase api={copy.openApi} name={copy.openName} span="half">
          <OrderSummary
            currency="USD"
            delivery={600}
            folding="never"
            lines={potteryLines}
            locale={copy.locale}
            style={looks.order}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.sumNote} title={copy.sumTitle}>
        <SampleCase api={copy.discountApi} name={copy.discountName} span="half">
          <OrderSummary
            currency="USD"
            delivery={0}
            discounts={[clayDiscount]}
            folding="never"
            lines={potteryLines.slice(0, 2)}
            locale={copy.locale}
            style={looks.order}
            tax={612}
          />
        </SampleCase>
        <SampleCase api={copy.germanApi} name={copy.germanName} span="half">
          <OrderSummary
            currency="EUR"
            delivery={490}
            folding="never"
            labels={germanLabels}
            lines={germanPotteryLines}
            locale="de-DE"
            style={looks.order}
            tax={1434}
            taxIncluded
            title={copy.germanTitle}
          />
        </SampleCase>
        <SampleCase api={copy.pendingApi} name={copy.pendingName} span="half">
          <OrderSummary
            currency="USD"
            delivery={null}
            folding="never"
            lines={potteryLines.slice(1)}
            locale={copy.locale}
            style={looks.order}
          />
        </SampleCase>
        <SampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <OrderSummary
            currency="USD"
            delivery={600}
            discounts={[largeVoucher]}
            folding="never"
            lines={potteryLines.slice(1)}
            locale={copy.locale}
            style={looks.order}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  order: {
    width: '100%',
    maxWidth: 340,
  },
})
