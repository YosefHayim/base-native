import { type ReactNode, useEffect, useEffectEvent, useState } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'
import { useVibration } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import {
  type CanCombine,
  type CouponAnswer,
  listReplacedCoupons,
  readCouponAnswer,
  sortByEnd,
  type WalletCoupon,
} from './coupon-wallet-rules'
import { writeMoney } from './money-text'
import { useToday } from './use-today'
import { isSameDay, writeDay } from './valid-days'

export interface CouponWalletWords {
  // Over the coupons, unless they have their own label.
  coupons: string
  // Over the ones that can't be used at the moment.
  notNow: string
  empty: string
  use: string
  inUse: string
  used: string
  noEnd: string
  endsToday: string
  until: (day: string) => string
  ended: (day: string) => string
  startsOn: (day: string) => string
  spendMore: (amount: string) => string
  replaces: (coupons: string) => string
  nowInUse: (coupon: string) => string
  putBack: (coupon: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    couponWallet: CouponWalletWords
  }
}

export interface CouponWalletProps {
  coupons: readonly WalletCoupon[]
  currency: string
  // The cents of the order, for coupons with a minimum.
  orderTotal?: number
  // The ids of the coupons in use.
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (couponIds: string[]) => void
  // Without it one coupon is used at a time.
  canCombine?: CanCombine
  // The device decides without it.
  today?: Date
  label?: string
  locale?: string
  words?: SomeWords<CouponWalletWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

const NOTHING_IN_USE: readonly string[] = []

// Which coupons can be used, which are in use and what each one says.
export function useCouponWallet({
  coupons,
  currency,
  orderTotal,
  value,
  defaultValue = NOTHING_IN_USE,
  onValueChange,
  canCombine = neverCombine,
  today,
  label,
  locale: passedLocale,
  words: passedWords,
}: CouponWalletProps) {
  const vibrate = useVibration()
  const locale = useLocale(passedLocale)
  const words = useWords('couponWallet', englishWords, passedWords)
  const shownDay = useToday(today)
  const [chosenIds, changeChosenIds] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [spokenWords, setSpokenWords] = useState('')

  const title = label ?? words.coupons
  const sortedCoupons = sortByEnd(coupons)

  const usableCoupons = sortedCoupons.filter(isUsable)
  const otherCoupons = sortedCoupons.filter(function isNotUsable(coupon) {
    return isUsable(coupon) == false
  })
  const couponsInUse = usableCoupons.filter(function isInUse(coupon) {
    return chosenIds.includes(coupon.id)
  })
  // Such as after the order got too small for them.
  const lostIds = otherCoupons.map(readId).filter(function wasInUse(couponId) {
    return chosenIds.includes(couponId)
  })

  function answerCoupon(coupon: WalletCoupon): CouponAnswer {
    return readCouponAnswer(coupon, {
      today: shownDay,
      orderTotal: orderTotal ?? null,
    })
  }

  function isUsable(coupon: WalletCoupon): boolean {
    return answerCoupon(coupon).status == 'usable'
  }

  function changeCoupons(nextCoupons: readonly WalletCoupon[]) {
    const nextIds = nextCoupons.map(readId)

    changeChosenIds(nextIds)
  }

  function writeAmount(cents: number) {
    return writeMoney({ cents, currency, locale })
  }

  function writeSavings({ savings }: WalletCoupon): string | null {
    if (savings == null) {
      return null
    }

    if ('percent' in savings) {
      const formatter = new Intl.NumberFormat(locale, {
        style: 'percent',
        numberingSystem: 'latn',
        maximumFractionDigits: 1,
      })

      return formatter.format(savings.percent / 100)
    }

    return writeMoney({ cents: savings.amount, currency, locale })
  }

  function describeEnd({ validUntil }: WalletCoupon): string {
    if (validUntil == null) {
      return words.noEnd
    }

    if (shownDay != null && isSameDay(shownDay, validUntil)) {
      return words.endsToday
    }

    return words.until(writeDay(validUntil, locale))
  }

  function describeCoupon(coupon: WalletCoupon): string {
    const answer = answerCoupon(coupon)

    if (answer.status == 'used') {
      return words.used
    }

    if (answer.status == 'orderTooSmall') {
      return words.spendMore(writeAmount(answer.missing))
    }

    if (answer.status == 'ended' && coupon.validUntil != null) {
      return words.ended(writeDay(coupon.validUntil, locale))
    }

    if (answer.status == 'notYet' && coupon.validFrom != null) {
      return words.startsOn(writeDay(coupon.validFrom, locale))
    }

    return describeEnd(coupon)
  }

  function describeReplaced(coupon: WalletCoupon): string | null {
    if (isUsable(coupon) == false || couponsInUse.includes(coupon)) {
      return null
    }

    const replaced = listReplacedCoupons(coupon, couponsInUse, canCombine)

    if (replaced.length == 0) {
      return null
    }

    const replacedTitles = replaced.map(function readTitle(replacedCoupon) {
      return replacedCoupon.title
    })

    return words.replaces(replacedTitles.join(', '))
  }

  function toggleCoupon(coupon: WalletCoupon) {
    vibrate('tick')

    if (couponsInUse.includes(coupon)) {
      const otherCouponsInUse = couponsInUse.filter(function stays({ id }) {
        return id != coupon.id
      })

      setSpokenWords(words.putBack(coupon.title))
      changeCoupons(otherCouponsInUse)
      return
    }

    const replaced = listReplacedCoupons(coupon, couponsInUse, canCombine)
    const stayingCoupons = couponsInUse.filter(function stays(couponInUse) {
      return replaced.includes(couponInUse) == false
    })

    setSpokenWords(words.nowInUse(coupon.title))
    changeCoupons([...stayingCoupons, coupon])
  }

  const giveUpLostCoupons = useEffectEvent(function giveUpLostCoupons() {
    changeCoupons(couponsInUse)
  })

  const lostNames = lostIds.join(' ')

  // Otherwise the app would go on with savings that nobody sees.
  useEffect(
    function tellAppAboutLostCoupons() {
      if (lostNames == '') {
        return
      }

      const timer = setTimeout(function giveUp() {
        giveUpLostCoupons()
      }, 0)

      return function stopGivingUp() {
        clearTimeout(timer)
      }
    },
    [lostNames],
  )

  function readTicket(coupon: WalletCoupon) {
    return {
      inUseLabel: words.inUse,
      isInUse: couponsInUse.includes(coupon),
      isUsable: usableCoupons.includes(coupon),
      line: describeCoupon(coupon),
      replacesLine: describeReplaced(coupon),
      savings: writeSavings(coupon),
      title: coupon.title,
      useLabel: words.use,
      onPress: function toggle() {
        toggleCoupon(coupon)
      },
    }
  }

  return {
    words,
    title,
    usableCoupons,
    otherCoupons,
    readTicket,
    spokenWords,
  }
}

const englishWords = {
  coupons: 'Your coupons',
  notNow: 'Can’t be used now',
  empty: 'No coupons yet',
  use: 'Use',
  inUse: 'In use',
  used: 'Already used',
  noEnd: 'No end date',
  endsToday: 'Ends today',
  until(day: string) {
    return `Until ${day}`
  },
  ended(day: string) {
    return `Ended ${day}`
  },
  startsOn(day: string) {
    return `Starts ${day}`
  },
  spendMore(amount: string) {
    return `Add ${amount} more to use it`
  },
  replaces(coupons: string) {
    return `Takes the place of ${coupons}`
  },
  // Only heard, with a screen reader.
  nowInUse(coupon: string) {
    return `${coupon} is in use`
  },
  putBack(coupon: string) {
    return `${coupon} is not in use any more`
  },
}

function neverCombine(): boolean {
  return false
}

function readId(coupon: WalletCoupon): string {
  return coupon.id
}

interface CouponListProps {
  label: string
  style: StyleProp<ViewStyle>
  children: ReactNode
}

export function CouponList({ label, style, children }: CouponListProps) {
  return (
    <View aria-label={label} role="list" style={style}>
      {children}
    </View>
  )
}
