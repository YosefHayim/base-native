import { AddressSearch } from 'touchmade/address-search'
import { CartScreen } from 'touchmade/cart-screen'
import { CheckoutScreen } from 'touchmade/checkout-screen'
import { ConversationScreen } from 'touchmade/conversation-screen'
import { OrderTrackingScreen } from 'touchmade/order-tracking-screen'
import { ProductOptions } from 'touchmade/product-options'
import { RatingStars } from 'touchmade/rating-stars'
import { ReceiptPrinter } from 'touchmade/receipt-printer'
import { ReviewSummary } from 'touchmade/review-summary'
import { SavedCards } from 'touchmade/saved-cards'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import { SearchScreen } from 'touchmade/search-screen'
import { SuccessScreen } from 'touchmade/success-screen'

// What this app is made of: see otherKitParts of a playground.
export const shopKitParts: readonly unknown[] = [
  AddressSearch,
  CartScreen,
  CheckoutScreen,
  ConversationScreen,
  OrderTrackingScreen,
  ProductOptions,
  RatingStars,
  ReceiptPrinter,
  ReviewSummary,
  SavedCards,
  ScreenRow,
  ScreenRowGroup,
  SearchScreen,
  SuccessScreen,
]
