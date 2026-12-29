import { OrderSummary } from 'touchmade/order-summary'

// Every price is in cents.
const orderLines = [
  { id: 'mug', title: 'Blue mug', quantity: 2, price: 2400 },
  { id: 'bowl', title: 'Breakfast bowl', quantity: 1, price: 3200 },
]

export function OrderSummaryPiece() {
  return (
    <OrderSummary
      currency="USD"
      delivery={600}
      folding="never"
      lines={orderLines}
      title="Your order"
    />
  )
}
