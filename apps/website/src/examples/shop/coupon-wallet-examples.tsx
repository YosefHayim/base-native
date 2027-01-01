import { StyleSheet, View } from 'react-native'
import { CouponWallet } from 'touchmade/coupon-wallet'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/coupon-wallet.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import {
  birthday,
  couponDay,
  delivery,
  goesWithDelivery,
  kitchen,
  longCoupon,
  spring,
  welcome,
  winter,
} from './coupon-wallet-shop'

const hebrewCoupons = [
  { ...kitchen, title: copy.hebrewKitchen },
  { ...delivery, title: copy.hebrewDelivery },
  { ...winter, title: copy.hebrewWinter },
]

const hebrewLabels = {
  ...copy.hebrewWords,
  until: function writeUntil(day: string) {
    return copy.hebrewUntil.replace('{day}', day)
  },
  ended: function writeEnded(day: string) {
    return copy.hebrewEnded.replace('{day}', day)
  },
  startsOn: function writeStart(day: string) {
    return copy.hebrewStartsOn.replace('{day}', day)
  },
  spendMore: function writeMissing(amount: string) {
    return copy.hebrewSpendMore.replace('{amount}', amount)
  },
  replaces: function writeReplaced(coupons: string) {
    return copy.hebrewReplaces.replace('{coupons}', coupons)
  },
}

const shop = {
  currency: 'USD',
  locale: copy.locale,
  today: couponDay,
}

export function CouponWalletExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.useNote} title={copy.useTitle}>
        <ExampleCase api={copy.allApi} name={copy.allName} span="half">
          <CouponWallet
            {...shop}
            coupons={[kitchen, welcome, delivery, spring, birthday, winter]}
            defaultValue={[kitchen.id]}
            orderTotal={6400}
          />
        </ExampleCase>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={styles.wide}>
            <DirectionProvider direction="rtl">
              <CouponWallet
                {...shop}
                coupons={hebrewCoupons}
                currency="ILS"
                defaultValue={[kitchen.id]}
                label={copy.hebrewLabel}
                words={hebrewLabels}
                locale="he-IL"
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
        <ExampleCase
          api={copy.togetherApi}
          name={copy.togetherName}
          span="half"
        >
          <CouponWallet
            {...shop}
            canCombine={goesWithDelivery}
            coupons={[kitchen, welcome, delivery]}
            defaultValue={[kitchen.id, delivery.id]}
          />
        </ExampleCase>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <CouponWallet
            {...shop}
            coupons={[kitchen, delivery]}
            orderTotal={3800}
          />
        </ExampleCase>
        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <CouponWallet {...shop} coupons={[longCoupon]} />
        </ExampleCase>
        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <CouponWallet {...shop} coupons={[]} />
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
