import type {
  CheckoutChoice,
  OrderAmounts,
  PaymentAnswer,
  PaymentRequest,
} from 'touchmade/checkout-screen'

interface Checkout {
  orderId: string
  orderNumber: string
  currency: string
  // Every price is in cents.
  amounts: OrderAmounts
  // The first one is chosen. A press on the row takes the next one.
  addresses: CheckoutChoice[]
  deliveries: CheckoutChoice[]
  payments: CheckoutChoice[]
}

// A sample order. Ask your own server here, and give back the same shape.
export async function loadCheckout(): Promise<Checkout> {
  return {
    orderId: 'order-1042',
    orderNumber: '1042',
    currency: 'USD',
    amounts: {
      lines: [
        { id: 'mug', title: 'Blue mug', quantity: 2, price: 2400 },
        { id: 'bowl', title: 'Breakfast bowl', quantity: 1, price: 3200 },
      ],
      delivery: 600,
    },
    addresses: [
      { title: 'Noa Levi', line: '12 Garden Street, Springfield' },
      { title: 'Noa at work', line: '4 Market Square, Springfield' },
    ],
    deliveries: [
      { title: 'Thursday', line: 'Between 9:00 and 12:00' },
      { title: 'Friday', line: 'Between 14:00 and 18:00' },
    ],
    payments: [
      { title: 'Visa', line: 'Ends in 4242' },
      { title: 'Mastercard', line: 'Ends in 1881' },
    ],
  }
}

// A sample that always says yes and charges nobody. Ask your payment service
// here, on your own server, and use request.paymentId so nobody pays twice.
export async function pay(_request: PaymentRequest): Promise<PaymentAnswer> {
  return { status: 'paid' }
}

// Asked when the connection broke while paying.
export async function checkPayment(_paymentId: string): Promise<PaymentAnswer> {
  return { status: 'not-charged' }
}
