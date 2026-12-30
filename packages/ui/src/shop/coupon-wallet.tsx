import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  CouponList,
  type CouponWalletProps,
  useCouponWallet,
} from './coupon-wallet-parts'
import type { WalletCoupon } from './coupon-wallet-rules'
import { CouponWalletTicket } from './coupon-wallet-ticket'

export type { CouponWalletWords } from './coupon-wallet-parts'
export type {
  CanCombine,
  CouponSavings,
  WalletCoupon,
} from './coupon-wallet-rules'

export function CouponWallet(settings: CouponWalletProps) {
  const styles = useStyles(createStyles)
  const wallet = useCouponWallet(settings)

  function showTicket(coupon: WalletCoupon) {
    return (
      <View key={coupon.id} role="listitem">
        <CouponWalletTicket {...wallet.readTicket(coupon)} />
      </View>
    )
  }

  return (
    <Entrance preset={settings.entrance} style={[styles.whole, settings.style]}>
      <Text style={styles.title}>{wallet.title}</Text>

      {settings.coupons.length == 0 && (
        <Text style={styles.empty}>{wallet.words.empty}</Text>
      )}

      {wallet.usableCoupons.length > 0 && (
        <CouponList label={wallet.title} style={styles.list}>
          {wallet.usableCoupons.map(showTicket)}
        </CouponList>
      )}

      {wallet.otherCoupons.length > 0 && (
        <View style={styles.others}>
          <Text style={styles.smallTitle}>{wallet.words.notNow}</Text>
          <CouponList label={wallet.words.notNow} style={styles.list}>
            {wallet.otherCoupons.map(showTicket)}
          </CouponList>
        </View>
      )}

      <Announcement words={wallet.spokenWords} />
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      alignSelf: 'stretch',
    },
    title: {
      paddingBottom: 10,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    list: {
      gap: 10,
    },
    others: {
      paddingTop: 18,
    },
    smallTitle: {
      paddingBottom: 10,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 20,
    },
    empty: {
      paddingVertical: 18,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
