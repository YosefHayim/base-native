import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from 'touchmade/design'
import { useDesign, useStyles } from 'touchmade/design-provider'
import { Icon } from 'touchmade/icon'
import { ScreenFrame } from 'touchmade/parts/screen-frame'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import { Text } from 'touchmade/text'

import { CartButton } from './shop-cart-button'
import {
  type Order,
  type Product,
  pickShownVariant,
  products,
  readRoute,
  SmallPhoto,
  shopWords,
  showPhoto,
  writeAmount,
} from './shop-data'
import { countInCart, type Stock } from './shop-rules'
import type { Shop } from './use-shop'

interface ShopFrontProps {
  shop: Shop
  insets: ScreenInsets
  onOpenProduct: (productId: string) => void
  onOpenOrder: (orderId: string) => void
  onOpenCart: () => void
  onSearch: () => void
}

export function ShopFront({
  shop,
  insets,
  onOpenProduct,
  onOpenOrder,
  onOpenCart,
  onSearch,
}: ShopFrontProps) {
  const styles = useStyles(createStyles)
  const ordersOnTheirWay = shop.orders.filter(function isNew({ arrivedOn }) {
    return arrivedOn == null
  })
  const ordersFromBefore = shop.orders.filter(function isOld({ arrivedOn }) {
    return arrivedOn != null
  })

  return (
    <ScreenFrame
      action={
        <CartButton count={countInCart(shop.items)} onPress={onOpenCart} />
      }
      insets={insets}
      line={shopWords.shopLine}
      title={shopWords.shop}
    >
      <SearchButton onPress={onSearch} />

      {ordersOnTheirWay.length > 0 && (
        <OrderRows orders={ordersOnTheirWay} onOpenOrder={onOpenOrder} />
      )}

      <View style={styles.shelf}>
        {products.map(function showProduct(product) {
          return (
            <ProductTile
              key={product.id}
              product={product}
              stock={shop.stock}
              onPress={function open() {
                onOpenProduct(product.id)
              }}
            />
          )
        })}
      </View>

      <OrderRows
        orders={ordersFromBefore}
        title={shopWords.orders}
        onOpenOrder={onOpenOrder}
      />
    </ScreenFrame>
  )
}

interface OrderRowsProps {
  title?: string
  orders: readonly Order[]
  onOpenOrder: (orderId: string) => void
}

function OrderRows({ title, orders, onOpenOrder }: OrderRowsProps) {
  return (
    <ScreenRowGroup title={title}>
      {orders.map(function showOrder(order) {
        return (
          <ScreenRow
            key={order.id}
            line={describeOrder(order)}
            sign={<OrderPhoto order={order} />}
            title={shopWords.order.replace('{number}', order.id)}
            onPress={function open() {
              onOpenOrder(order.id)
            }}
          />
        )
      })}
    </ScreenRowGroup>
  )
}

function SearchButton({ onPress }: { onPress: () => void }) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [styles.search, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={shopWords.search}
      accessibilityRole="button"
      style={pickLook}
      onPress={onPress}
    >
      <Icon
        color={design.mutedForeground}
        height={20}
        name="search"
        width={20}
      />
      <Text style={styles.searchWords}>{shopWords.search}</Text>
    </Pressable>
  )
}

interface ProductTileProps {
  product: Product
  stock: Stock
  onPress: () => void
}

function ProductTile({ product, stock, onPress }: ProductTileProps) {
  const styles = useStyles(createStyles)
  const shownVariant = pickShownVariant(product, stock)
  const isSoldOut = stock[shownVariant.id] == 0
  const priceLine = describePrice(product, shownVariant.price)

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [styles.tile, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={`${product.title}, ${priceLine}`}
      accessibilityRole="button"
      style={pickLook}
      onPress={onPress}
    >
      <View style={[styles.photo, isSoldOut && styles.faded]}>
        {showPhoto(product.id, shownVariant.valueId)}
      </View>
      <View style={styles.words}>
        <Text numberOfLines={1} style={styles.title}>
          {product.title}
        </Text>
        <Text style={styles.price}>
          {isSoldOut && shopWords.soldOut}
          {isSoldOut == false && priceLine}
        </Text>
      </View>
    </Pressable>
  )
}

function describePrice({ variants }: Product, shownPrice: number) {
  const hasOtherPrices = variants.some(function costsMore({ price }) {
    return price != shownPrice
  })

  if (hasOtherPrices) {
    return shopWords.from.replace('{price}', writeAmount(shownPrice))
  }

  return writeAmount(shownPrice)
}

function OrderPhoto({ order }: { order: Order }) {
  const [firstItem] = order.items

  return <SmallPhoto>{firstItem?.picture}</SmallPhoto>
}

function describeOrder({
  deliveryId,
  stopPlace,
  arrivedOn,
  sentBack,
}: Order): string {
  if (sentBack != null) {
    return shopWords.sentBack.replace('{amount}', writeAmount(sentBack.cents))
  }

  if (arrivedOn != null) {
    return shopWords.arrivedOn.replace('{date}', arrivedOn)
  }

  const { stops, arrivals } = readRoute(deliveryId)

  if (stopPlace == stops.length - 1) {
    return shopWords.arrived
  }

  return `${stops[stopPlace]?.title}, ${arrivals[stopPlace]?.title}`
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    search: {
      height: 48,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 16,
      borderRadius: 24,
      backgroundColor: design.secondary,
    },
    searchWords: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 22,
    },
    pressed: {
      opacity: 0.6,
    },
    shelf: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 14,
      rowGap: 22,
    },
    tile: {
      flexBasis: '45%',
      flexGrow: 1,
      gap: 10,
    },
    photo: {
      aspectRatio: 1,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    faded: {
      opacity: 0.45,
    },
    words: {
      gap: 1,
    },
    title: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 22,
    },
    price: {
      color: design.mutedForeground,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
  })

  return styles
}
