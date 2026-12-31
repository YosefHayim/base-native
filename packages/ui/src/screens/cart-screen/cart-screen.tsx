import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { useLocale } from '../../design/locale'
import { prepareStyles, useStyles } from '../../design/touchmade'
import { Announcement } from '../../device/announcement'
import { SkeletonGroup } from '../../feedback/skeleton-group'
import { type ScreenAnswer, useScreenSend } from '../../hooks/use-screen-send'
import { cartScene } from '../../illustrations/illustration-cart/illustration-cart'
import {
  CouponField,
  type CouponFieldWords,
} from '../../shop/coupon-field/coupon-field'
import type { Coupon } from '../../shop/coupon-field/rules'
import { writeMoney } from '../../shop/money-text'
import {
  listOrderParts,
  type OrderDiscount,
  readPartsTotal,
} from '../../shop/order-summary/sums'
import {
  type CartDelivery,
  type CartItem,
  listCartLines,
  readBuyableQuantity,
  readCartDelivery,
} from '../cart-items'
import { CartRows } from '../cart-rows/cart-rows'
import { useCartRows } from '../cart-rows/parts'
import { CartTotal } from '../cart-total'
import {
  LoadFailed,
  OrderPicture,
  type OrderScreenStatus,
  ProblemLine,
} from '../order-screen-parts'
import { ScreenButton } from '../screen-button'
import { ScreenFrame } from '../screen-frame'
import type { ScreenInsets } from '../screen-insets'
import { type CheckCoupon, useCartCoupon } from '../use-cart-coupon'
import { LoadingCartRows } from './loading'
import { CartSums } from './sums'
import { type CartWords, useCartWords } from './words'

export type { Coupon, CouponAnswer } from '../../shop/coupon-field/rules'
export type { CartItem } from '../cart-items'
export type { CartWords } from './words'

export interface CheckedOutCart {
  // Without what is sold out or saved for later.
  items: CartItem[]
  coupon: Coupon | null
  // The total on the screen, in cents.
  total: number
}

interface CartScreenProps {
  items?: readonly CartItem[] | undefined
  defaultItems?: readonly CartItem[]
  onItemsChange?: ((items: CartItem[]) => void) | undefined
  currency: string
  locale?: string
  status?: OrderScreenStatus
  // Cents. Null or nothing when the next step knows it.
  delivery?: number | null
  // From this many cents on, delivery costs nothing.
  freeDeliveryFrom?: number
  defaultCoupon?: Coupon | null
  // Asked for a new code, and again after every change of the cart.
  onCheckCoupon?: CheckCoupon | undefined
  // After it was added, taken out or counted again. Keep it, and give it back
  // as defaultCoupon when the cart opens the next time.
  onCouponChange?: ((coupon: Coupon | null) => void) | undefined
  onCheckout: (cart: CheckedOutCart) => ScreenAnswer | Promise<ScreenAnswer>
  onOpenItem?: ((itemId: string) => void) | undefined
  // The way out of an empty cart.
  onShop?: (() => void) | undefined
  onRetry?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  onBack?: (() => void) | undefined
  words?: Partial<CartWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

export function CartScreen({
  items: passedItems,
  defaultItems,
  onItemsChange,
  currency,
  locale: passedLocale,
  status = 'ready',
  delivery,
  freeDeliveryFrom,
  defaultCoupon = null,
  onCheckCoupon,
  onCouponChange,
  onCheckout,
  onOpenItem,
  onShop,
  onRetry,
  onBack,
  words: passedWords,
  insets,
  style,
}: CartScreenProps) {
  const words = useCartWords(passedWords)
  const styles = useStyles(createStyles)
  const locale = useLocale(passedLocale)
  const { isSending, problem, setProblem, clearProblem, send } = useScreenSend(
    words.failed,
  )
  const cart = useCartRows({
    items: passedItems,
    defaultItems,
    onItemsChange,
    words: passedWords,
    onChange: clearProblem,
  })
  const { items, allRows, spokenChange } = cart

  const lines = listCartLines(items)
  const {
    coupon,
    changeCoupon,
    isCounting,
    isUnchecked,
    lostMessage,
    checkCode,
    checkAgain,
  } = useCartCoupon({
    defaultCoupon,
    lines,
    canAsk: status == 'ready',
    onCheckCoupon,
    onCouponChange,
    refusedMessage: words.couponRefused,
  })
  let countedCoupon = coupon

  if (isUnchecked) {
    countedCoupon = null
  }

  const linesCents = readPartsTotal(listOrderParts({ lines }))
  const cartDelivery = readCartDelivery({
    linesCents,
    delivery,
    freeDeliveryFrom,
  })
  const parts = listOrderParts({
    lines,
    discounts: listDiscounts(coupon, isUnchecked),
    delivery: readDeliveryCents(cartDelivery),
  })
  const total = readPartsTotal(parts)

  function writeAmount(cents: number) {
    return writeMoney({ cents, currency, locale })
  }

  function checkOut() {
    if (status == 'offline') {
      setProblem({ message: words.offlineCheckout })
      return
    }

    if (lines.length == 0) {
      setProblem({ message: words.nothingToBuy })
      return
    }

    const boughtItems = items.filter(function isBought(item) {
      return item.savedForLater != true && readBuyableQuantity(item) > 0
    })
    const countedItems = boughtItems.map(function countWhatIsLeft(item) {
      return { ...item, quantity: readBuyableQuantity(item) }
    })

    send(function giveToApp() {
      return onCheckout({ items: countedItems, coupon: countedCoupon, total })
    })
  }

  const frame = { backLabel: words.back, insets, onBack, style }

  // The same group in both, so the content comes out of the plates.
  const loading = {
    arrivedLabel: words.cartLoaded,
    label: words.cartLoading,
    plates: <LoadingCartRows />,
  }

  if (status == 'loading') {
    return (
      <ScreenFrame {...frame} title={words.title}>
        <SkeletonGroup {...loading} busy>
          {null}
        </SkeletonGroup>
      </ScreenFrame>
    )
  }

  if (status == 'failed') {
    return (
      <LoadFailed
        {...frame}
        scene={cartScene}
        words={words}
        onRetry={onRetry}
      />
    )
  }

  if (allRows.length == 0) {
    return (
      <ScreenFrame
        {...frame}
        footer={
          onShop != null && <ScreenButton label={words.shop} onPress={onShop} />
        }
        line={words.emptyLine}
        picture={<OrderPicture scene={cartScene} />}
        placement="middle"
        title={words.emptyTitle}
      />
    )
  }

  // Nobody checks out with a total that isn't final. Without the coupon the
  // way on is open again.
  const asksAgain = isUnchecked && status == 'ready'
  let spokenWords = ''
  let offlineLine: string | undefined
  const couponSettings: { locale?: string; error?: string } = {}
  const couponLabels: Partial<CouponFieldWords> = {
    add: words.addCoupon,
    apply: words.applyCoupon,
    removeCode(code: string) {
      return words.removeCoupon.replace('{code}', code)
    },
  }

  if (spokenChange != '' && isCounting == false) {
    spokenWords = `${spokenChange}. ${words.total} ${writeAmount(total)}`
  }

  if (isUnchecked) {
    spokenWords = `${spokenWords} ${words.totalUnchecked}`.trim()
    couponLabels.savings = function sayUnchecked() {
      return words.couponUnchecked
    }
  }

  if (status == 'offline') {
    offlineLine = words.offline
  }

  if (locale != null) {
    couponSettings.locale = locale
  }

  if (lostMessage != null) {
    couponSettings.error = lostMessage
  }

  const rowSettings = {
    cart,
    currency,
    locale,
    words: passedWords,
    onOpenItem,
  }

  // The total in the footer and each line inside the frame are one area.
  return (
    <ScreenFrame
      {...frame}
      footer={
        <View style={styles.footer}>
          {problem != null && <ProblemLine message={problem.message} />}

          <CartTotal
            counting={isCounting}
            currency={currency}
            locale={locale}
            total={total}
            unchecked={isUnchecked}
            words={passedWords}
          />

          {asksAgain && (
            <ScreenButton label={words.checkCoupon} onPress={checkAgain} />
          )}

          {asksAgain == false && (
            <ScreenButton
              isWaiting={isSending || isCounting}
              label={words.checkOut}
              onPress={checkOut}
            />
          )}
        </View>
      }
      line={offlineLine}
      title={words.title}
    >
      <SkeletonGroup {...loading} busy={false}>
        <View style={styles.content}>
          <CartRows {...rowSettings} list="cart" />

          {lines.length > 0 && (
            <CartSums
              delivery={cartDelivery}
              freeDeliveryFrom={freeDeliveryFrom}
              linesCents={linesCents}
              parts={parts}
              words={words}
              writeAmount={writeAmount}
            >
              {onCheckCoupon != null && (
                <CouponField
                  {...couponSettings}
                  currency={currency}
                  defaultOpen={defaultCoupon != null}
                  entrance="none"
                  label={words.coupon}
                  words={couponLabels}
                  value={coupon}
                  onCheck={checkCode}
                  onValueChange={changeCoupon}
                />
              )}
            </CartSums>
          )}

          <CartRows {...rowSettings} list="saved" />
        </View>
      </SkeletonGroup>

      <Announcement words={spokenWords} />
    </ScreenFrame>
  )
}

// A coupon that nobody could check stays in the cart and takes nothing off.
function listDiscounts(
  coupon: Coupon | null,
  isUnchecked: boolean,
): readonly OrderDiscount[] {
  if (coupon == null) {
    return []
  }

  const { code, savings } = coupon

  return [{ id: 'coupon', label: code, savings, invalid: isUnchecked }]
}

function readDeliveryCents(delivery: CartDelivery): number | null {
  switch (delivery.kind) {
    case 'unknown':
      return null

    case 'free':
      return 0

    case 'paid':
      return delivery.cents
  }
}

function createStyles() {
  const styles = StyleSheet.create({
    // The same room between the parts as the frame of the screen gives.
    content: {
      gap: 28,
    },
    footer: {
      gap: 12,
    },
  })

  return styles
}

prepareStyles(createStyles)
