import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { englishCheckoutScreenWords } from 'touchmade/checkout-screen-words'
import type { Design } from 'touchmade/design'
import { useDesign, useLooks } from 'touchmade/design-provider'
import { Icon, type IconName } from 'touchmade/icon'
import { OrderSummary } from 'touchmade/order-summary'
import { readOrderTotal } from 'touchmade/order-summary-sums'
import {
  type OrderArrival,
  type OrderCourier,
  OrderTrackingScreen,
} from 'touchmade/order-tracking-screen'
import { type ReceiptLine, ReceiptPrinter } from 'touchmade/receipt-printer'
import { ScreenButton } from 'touchmade/screen-button'
import { ScreenFrame, type ScreenInsets } from 'touchmade/screen-frame'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import { ScreenTextArea } from 'touchmade/screen-text-area'
import { SuccessScreen } from 'touchmade/success-screen'
import { Text } from 'touchmade/text'
import { useScreenSend } from 'touchmade/use-screen-send'

import { waitLikeANetwork } from '@/docs/example-app'
import { DeliveryMapPicture } from '@/docs/shop-pictures'

import {
  deliveries,
  findById,
  listStops,
  nameCard,
  type Order,
  readRoute,
  reasons,
  type ShopReturn,
  SmallPhoto,
  shopCurrency,
  shopLocale,
  shopWords,
  writeAmount,
  writePhotoLines,
} from './shop-data'
import { readMoneyBack, writeOrderAmounts } from './shop-rules'

interface OrderScreenProps {
  order: Order
  insets: ScreenInsets
}

function readTotal(order: Order) {
  const amounts = writeOrderAmounts(order, order.deliveryId)

  return readOrderTotal(amounts)
}

function hasArrived({ deliveryId, stopPlace }: Order) {
  return stopPlace == readRoute(deliveryId).stops.length - 1
}

interface PaidScreenProps extends OrderScreenProps {
  onFollow: () => void
  onShop: () => void
}

export function PaidScreen({
  order,
  insets,
  onFollow,
  onShop,
}: PaidScreenProps) {
  const delivery = findById(deliveries, order.deliveryId)

  return (
    <SuccessScreen
      facts={[
        { label: shopWords.orderLabel, value: order.id, copyable: true },
        { label: shopWords.total, value: writeAmount(readTotal(order)) },
        { label: shopWords.arrivesLabel, value: delivery?.title ?? '' },
      ]}
      insets={insets}
      line={shopWords.paidLine}
      title={shopWords.paid}
      words={{ done: shopWords.follow, more: shopWords.backToShop }}
      onDone={onFollow}
      onMore={onShop}
    />
  )
}

interface TrackingScreenProps extends OrderScreenProps {
  onLookAgain: () => Promise<void>
  onWrite: () => void
  onOpenOrder: () => void
  onBack: () => void
}

export function TrackingScreen({
  order,
  insets,
  onLookAgain,
  onWrite,
  onOpenOrder,
  onBack,
}: TrackingScreenProps) {
  const { stopPlace, deliveryId, arrivedOn } = order
  const route = readRoute(deliveryId)
  let arrival = route.arrivals[stopPlace] ?? { title: '' }
  let courier: OrderCourier | undefined

  if (route.courier?.place == stopPlace) {
    courier = route.courier
  }

  if (arrivedOn != null) {
    arrival = { title: arrivedOn }
  }

  return (
    <OrderTrackingScreen
      arrival={arrival satisfies OrderArrival}
      courier={courier}
      currentStopId={route.stops[stopPlace]?.id ?? ''}
      insets={insets}
      map={courier != null && <DeliveryMapPicture />}
      orderNumber={order.id}
      stops={listStops(route, stopPlace)}
      things={order.items.map(function showThing(item) {
        return {
          id: item.id,
          title: item.title,
          line: `${item.quantity} × ${item.description}`,
          picture: item.picture,
        }
      })}
      words={{ help: shopWords.receiptAndReturns }}
      onBack={onBack}
      onHelp={onOpenOrder}
      onMessage={onWrite}
      {...(arrivedOn == null && { updatedAt: route.times[stopPlace] })}
      {...(hasArrived(order) == false && { onRefresh: onLookAgain })}
      {...(hasArrived(order) &&
        route.proof != null &&
        arrivedOn == null && { proof: route.proof })}
    />
  )
}

interface OrderDetailsProps extends OrderScreenProps {
  onOpenReceipt: () => void
  onSendBack: () => void
  onBack: () => void
}

export function OrderDetails({
  order,
  insets,
  onOpenReceipt,
  onSendBack,
  onBack,
}: OrderDetailsProps) {
  const { sentBack } = order
  const amounts = writeOrderAmounts(order, order.deliveryId)
  const canSendBack = hasArrived(order) && sentBack == null
  let sendBackLine = shopWords.sendBackLine

  if (hasArrived(order) == false) {
    sendBackLine = shopWords.sendBackLater
  }

  if (sentBack != null) {
    sendBackLine = shopWords.sentBack.replace(
      '{amount}',
      writeAmount(sentBack.cents),
    )
  }

  return (
    <ScreenFrame
      insets={insets}
      line={shopWords.orderedOn.replace('{date}', order.orderedOn)}
      title={shopWords.order.replace('{number}', order.id)}
      onBack={onBack}
    >
      <ScreenRowGroup>
        <ScreenRow
          line={shopWords.receiptLine}
          sign={<RowSign name="receipt" />}
          title={shopWords.receipt}
          onPress={onOpenReceipt}
        />
        <ScreenRow
          line={sendBackLine}
          sign={<RowSign name="undo" />}
          title={shopWords.sendBack}
          {...(canSendBack && { onPress: onSendBack })}
        />
      </ScreenRowGroup>

      <OrderSummary
        {...amounts}
        currency={shopCurrency}
        defaultOpen={true}
        entrance="none"
        folding="always"
        labels={{ countPieces: countThings }}
        lines={writePhotoLines(order.items)}
        locale={shopLocale}
        variant="ghost"
      />
    </ScreenFrame>
  )
}

// The same words as in the checkout.
function countThings(pieces: number) {
  if (pieces == 1) {
    return englishCheckoutScreenWords.onePiece
  }

  return englishCheckoutScreenWords.pieces.replace('{count}', String(pieces))
}

function RowSign({ name }: { name: IconName }) {
  const design = useDesign()

  return <Icon color={design.foreground} height={22} name={name} width={22} />
}

interface ReceiptScreenProps extends OrderScreenProps {
  onBack: () => void
}

export function ReceiptScreen({ order, insets, onBack }: ReceiptScreenProps) {
  return (
    <ScreenFrame insets={insets} title={shopWords.receipt} onBack={onBack}>
      <ReceiptPrinter lines={writeReceipt(order)} />
    </ScreenFrame>
  )
}

function writeReceipt(order: Order): ReceiptLine[] {
  const { items, coupon, deliveryId, sentBack } = order
  const { delivery } = writeOrderAmounts(order, deliveryId)
  const itemLines = items.map(function writeItem(item): ReceiptLine {
    const { id, title, description, price, quantity } = item

    return {
      id,
      label: `${quantity} × ${title}, ${description}`,
      amount: writeAmount(price * quantity),
      kind: 'item',
    }
  })
  const couponLines: ReceiptLine[] = []
  const returnLines: ReceiptLine[] = []
  let deliveryAmount = writeAmount(delivery ?? 0)

  if (delivery == 0) {
    deliveryAmount = shopWords.free
  }

  if (coupon != null) {
    couponLines.push({
      id: 'coupon',
      label: coupon.code,
      amount: writeAmount(-coupon.savings),
      kind: 'item',
    })
  }

  if (sentBack != null) {
    returnLines.push({
      id: 'back',
      label: shopWords.moneyBack,
      amount: writeAmount(sentBack.cents),
      kind: 'item',
    })
  }

  return [
    { id: 'shop', label: shopWords.shop, kind: 'heading' },
    { id: 'date', label: order.orderedOn, kind: 'note' },
    { id: 'first-rule', label: '', kind: 'rule' },
    ...itemLines,
    { id: 'second-rule', label: '', kind: 'rule' },
    ...couponLines,
    {
      id: 'delivery',
      label: shopWords.delivery,
      amount: deliveryAmount,
      kind: 'item',
    },
    {
      id: 'total',
      label: shopWords.total,
      amount: writeAmount(readTotal(order)),
      kind: 'total',
    },
    ...returnLines,
    {
      id: 'card',
      label: shopWords.paidWith.replace('{card}', nameCard(order.cardId)),
      kind: 'note',
    },
    {
      id: 'code',
      label: shopWords.order.replace('{number}', order.id),
      kind: 'code',
    },
  ]
}

interface SendBackScreenProps extends OrderScreenProps {
  onSent: (sentBack: ShopReturn) => void
  onBack: () => void
}

const MOST_LETTERS = 300

export function SendBackScreen({
  order,
  insets,
  onSent,
  onBack,
}: SendBackScreenProps) {
  const looks = useLooks(describeLooks)
  const [itemIds, setItemIds] = useState<readonly string[]>([])
  const [reasonId, setReasonId] = useState<string | null>(null)
  const [words, setWords] = useState('')
  const { isSending, send } = useScreenSend(shopWords.sendBackFailed)
  const cents = readMoneyBack(order, itemIds)
  const canSend = itemIds.length > 0 && reasonId != null

  function changeItem(itemId: string) {
    if (itemIds.includes(itemId) == false) {
      setItemIds([...itemIds, itemId])
      return
    }

    setItemIds(
      itemIds.filter(function isOther(otherId) {
        return otherId != itemId
      }),
    )
  }

  async function sendBack() {
    await waitLikeANetwork()
    onSent({ id: `R-${order.id}`, itemIds, cents })
  }

  return (
    <ScreenFrame
      footer={
        <View style={looks.footer}>
          <View style={looks.moneyBack}>
            <Text style={looks.moneyLabel}>{shopWords.moneyBack}</Text>
            <Text style={looks.money}>{writeAmount(cents)}</Text>
          </View>
          <ScreenButton
            disabled={canSend == false}
            isWaiting={isSending}
            label={shopWords.bookReturn}
            onPress={function bookReturn() {
              send(sendBack)
            }}
          />
        </View>
      }
      insets={insets}
      title={shopWords.returnTitle}
      onBack={onBack}
    >
      <ScreenRowGroup>
        {order.items.map(function showItem(item) {
          const { id, title, quantity, description, picture } = item

          return (
            <ScreenRow
              checked={itemIds.includes(id)}
              key={id}
              line={`${quantity} × ${description}`}
              sign={<SmallPhoto>{picture}</SmallPhoto>}
              title={title}
              onPress={function change() {
                changeItem(id)
              }}
            />
          )
        })}
      </ScreenRowGroup>

      <View accessibilityRole="radiogroup">
        <ScreenRowGroup title={shopWords.returnReason}>
          {reasons.map(function showReason({ id, title }) {
            return (
              <ScreenRow
                key={id}
                selected={id == reasonId}
                title={title}
                onPress={function choose() {
                  setReasonId(id)
                }}
              />
            )
          })}
        </ScreenRowGroup>
      </View>

      <ScreenTextArea
        label={shopWords.returnMore}
        maxLength={MOST_LETTERS}
        placeholder={shopWords.returnExample}
        text={words}
        writeCount={function countLetters(lettersLeft) {
          return shopWords.lettersLeft.replace('{count}', String(lettersLeft))
        }}
        onChangeText={setWords}
      />
    </ScreenFrame>
  )
}

interface SentBackScreenProps extends OrderScreenProps {
  onDone: () => void
}

export function SentBackScreen({ order, insets, onDone }: SentBackScreenProps) {
  const { sentBack, cardId } = order

  if (sentBack == null) {
    return null
  }

  return (
    <SuccessScreen
      facts={[
        { label: shopWords.returnLabel, value: sentBack.id, copyable: true },
        { label: shopWords.moneyBack, value: writeAmount(sentBack.cents) },
        { label: shopWords.backTo, value: nameCard(cardId) },
      ]}
      insets={insets}
      line={shopWords.returnBookedLine}
      title={shopWords.returnBooked}
      onDone={onDone}
    />
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    footer: {
      gap: 12,
    },
    moneyBack: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 16,
    },
    moneyLabel: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 28,
    },
    money: {
      color: design.foreground,
      fontSize: 22,
      fontVariant: ['tabular-nums'],
      fontWeight: '700',
      letterSpacing: -0.5,
      lineHeight: 28,
    },
  })

  return looks
}
