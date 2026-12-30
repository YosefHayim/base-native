import { useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { SkeletonGroup } from '../feedback/skeleton-group'
import { useOwnValue } from '../hooks/use-own-value'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { cartScene } from '../illustrations/illustration-cart'
import { MovingNumber } from '../motion/moving-number'
import { CouponField, type CouponFieldWords } from '../shop/coupon-field'
import type { Coupon } from '../shop/coupon-field-rules'
import { writeMoney } from '../shop/money-text'
import {
  listOrderParts,
  type OrderDiscount,
  readPartsTotal,
} from '../shop/order-summary-sums'
import { Text } from '../words-and-labels/text'
import {
  type CartDelivery,
  type CartItem,
  changeItem,
  listCartLines,
  placeRemovedItems,
  readBuyableQuantity,
  readCartDelivery,
  removeItem,
} from './cart-items'
import { LoadingCartRows } from './cart-screen-loading'
import { CartRow } from './cart-screen-row'
import { CartSums } from './cart-screen-sums'
import { type CartWords, englishCartScreenWords } from './cart-screen-words'
import {
  LoadFailed,
  OrderPicture,
  type OrderScreenStatus,
  ProblemLine,
} from './order-screen-parts'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import type { ScreenInsets } from './screen-insets'
import { type CheckCoupon, useCartCoupon } from './use-cart-coupon'

export type { Coupon, CouponAnswer } from '../shop/coupon-field-rules'
export type { CartItem } from './cart-items'
export type { CartWords } from './cart-screen-words'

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

const NO_ITEMS: readonly CartItem[] = []

export function CartScreen({
  items: passedItems,
  defaultItems = NO_ITEMS,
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
  const words = useWords('cartScreen', englishCartScreenWords, passedWords)
  const styles = useStyles(createStyles)
  const locale = useLocale(passedLocale)
  const [items, setItems] = useOwnValue(
    passedItems,
    defaultItems,
    onItemsChange,
  )
  const [removedItems, setRemovedItems] = useState<readonly CartItem[]>([])
  const [order, setOrder] = useState<readonly string[]>([])
  const [spokenChange, setSpokenChange] = useState('')
  // What the app still has was not removed. It is shown, and it is paid for.
  const goneItems = removedItems.filter(function isGone(removedItem) {
    return (
      items.some(function isStillThere(item) {
        return item.id == removedItem.id
      }) == false
    )
  })
  const { isSending, problem, setProblem, clearProblem, send } = useScreenSend(
    words.failed,
  )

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

  const allRows = placeRemovedItems({ items, removedItems: goneItems, order })
  const cartRows = allRows.filter(function isInCart(item) {
    return item.savedForLater != true
  })
  const savedRows = allRows.filter(function isSaved(item) {
    return item.savedForLater == true
  })

  function writeAmount(cents: number) {
    return writeMoney({ cents, currency, locale })
  }

  function changeItems(nextItems: CartItem[]) {
    clearProblem()
    setItems(nextItems)
  }

  function changeQuantity(item: CartItem, quantity: number) {
    setSpokenChange(`${item.title}, ${quantity}`)
    changeItems(changeItem({ items, itemId: item.id, change: { quantity } }))
  }

  function remove(item: CartItem) {
    const shownIds = allRows.map(function readId(row) {
      return row.id
    })

    setOrder(shownIds)
    setRemovedItems([...goneItems, item])
    setSpokenChange(words.removed.replace('{title}', item.title))
    changeItems(removeItem(items, item.id))
  }

  function undoRemove(item: CartItem) {
    const itemsWithThing = placeRemovedItems({
      items,
      removedItems: [item],
      order,
    })

    setRemovedItems(removeItem(removedItems, item.id))
    setSpokenChange(item.title)
    changeItems(itemsWithThing)
  }

  function changeSaved(item: CartItem, isSavedForLater: boolean) {
    let spokenWords = words.moveNamed

    if (isSavedForLater) {
      spokenWords = words.saveNamed
    }

    setSpokenChange(spokenWords.replace('{title}', item.title))
    changeItems(
      changeItem({
        items,
        itemId: item.id,
        change: { savedForLater: isSavedForLater },
      }),
    )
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

  function showRow(item: CartItem) {
    const isRemoved = goneItems.some(function isThisOne(removedItem) {
      return removedItem.id == item.id
    })

    return (
      <CartRow
        key={item.id}
        isRemoved={isRemoved}
        item={item}
        words={words}
        writeAmount={writeAmount}
        onOpenItem={onOpenItem}
        onQuantityChange={changeQuantity}
        onRemove={remove}
        onSavedChange={changeSaved}
        onUndo={undoRemove}
      />
    )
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

  return (
    <ScreenFrame
      {...frame}
      footer={
        <View style={styles.footer}>
          {problem != null && <ProblemLine message={problem.message} />}

          <View style={styles.total}>
            <Text style={styles.totalLabel}>{words.total}</Text>
            <View style={isCounting && styles.uncertain}>
              <MovingNumber style={styles.totalAmount}>
                {writeAmount(total)}
              </MovingNumber>
            </View>
          </View>

          {isUnchecked && (
            <Text style={styles.unchecked}>{words.totalUnchecked}</Text>
          )}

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
          {cartRows.length > 0 && (
            <View style={styles.rows}>{cartRows.map(showRow)}</View>
          )}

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

          {savedRows.length > 0 && (
            <View style={styles.saved}>
              <Text accessibilityRole="header" style={styles.savedTitle}>
                {words.savedTitle}
              </Text>
              {savedRows.map(showRow)}
            </View>
          )}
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // The same room between the parts as the frame of the screen gives.
    content: {
      gap: 28,
    },
    // The first row has its own room above it.
    rows: {
      marginTop: -14,
    },
    saved: {
      paddingTop: 12,
    },
    savedTitle: {
      color: design.foreground,
      fontSize: 20,
      fontWeight: '700',
      letterSpacing: -0.4,
      lineHeight: 26,
    },
    footer: {
      gap: 12,
    },
    total: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 16,
    },
    totalLabel: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 28,
    },
    totalAmount: {
      color: design.foreground,
      fontSize: 22,
      fontVariant: ['tabular-nums'],
      fontWeight: '700',
      letterSpacing: -0.5,
      lineHeight: 28,
    },
    uncertain: {
      opacity: 0.4,
    },
    unchecked: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 18,
    },
  })

  return styles
}

prepareStyles(createStyles)
