import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { useLocale } from '../../design/locale'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { writeMoney } from '../../shop/money-text'
import { Text } from '../../words-and-labels/text/text'
import type { CartItem } from '../cart-items'
import { CartRow } from '../cart-screen/row'
import { useCartWords } from '../cart-screen/words'
import { type CartRowsRequest, type CartRowsState, useCartRows } from './parts'

interface CartRowsProps extends CartRowsRequest {
  currency: string
  locale?: string | undefined
  // Which rows to show: those in the cart, those saved for later, or both.
  list?: 'cart' | 'saved' | 'all'
  // Rows that a screen holds itself, so two lists can share them.
  cart?: CartRowsState
  onOpenItem?: ((itemId: string) => void) | undefined
  style?: StyleProp<ViewStyle>
}

// The things in a cart. A removed one leaves a way back in its place.
export function CartRows({
  currency,
  locale: passedLocale,
  list = 'all',
  cart: passedCart,
  onOpenItem,
  style,
  ...request
}: CartRowsProps) {
  const styles = useStyles(createStyles)
  const words = useCartWords(request.words)
  const locale = useLocale(passedLocale)
  const ownCart = useCartRows(request)
  const cart = passedCart ?? ownCart

  const cartRows = cart.allRows.filter(function isInCart(item) {
    return item.savedForLater != true
  })
  const savedRows = cart.allRows.filter(function isSaved(item) {
    return item.savedForLater == true
  })
  const showsCart = list != 'saved' && cartRows.length > 0
  const showsSaved = list != 'cart' && savedRows.length > 0

  if (showsCart == false && showsSaved == false) {
    return null
  }

  function writeAmount(cents: number) {
    return writeMoney({ cents, currency, locale })
  }

  function showRow(item: CartItem) {
    return (
      <CartRow
        key={item.id}
        isRemoved={cart.wasRemoved(item)}
        item={item}
        words={words}
        writeAmount={writeAmount}
        onOpenItem={onOpenItem}
        onQuantityChange={cart.changeQuantity}
        onRemove={cart.remove}
        onSavedChange={cart.changeSaved}
        onUndo={cart.undoRemove}
      />
    )
  }

  return (
    <View style={[styles.lists, style]}>
      {showsCart && <View style={styles.rows}>{cartRows.map(showRow)}</View>}

      {showsSaved && (
        <View style={styles.saved}>
          <Text accessibilityRole="header" style={styles.savedTitle}>
            {words.savedTitle}
          </Text>
          {savedRows.map(showRow)}
        </View>
      )}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // The room between the two lists, when both are shown.
    lists: {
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
  })

  return styles
}

prepareStyles(createStyles)
