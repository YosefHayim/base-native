import type { CartItem } from 'touchmade/cart-screen'

interface Cart {
  currency: string
  // Every price is in cents.
  delivery: number
  freeDeliveryFrom: number
  items: CartItem[]
}

// A sample cart. Ask your own server here, and give back the same shape.
export async function loadCart(): Promise<Cart> {
  return {
    currency: 'USD',
    delivery: 600,
    freeDeliveryFrom: 10_000,
    items: [
      {
        id: 'mug',
        title: 'Blue mug',
        description: '300 ml',
        price: 2400,
        quantity: 2,
      },
      {
        id: 'bowl',
        title: 'Breakfast bowl',
        description: 'Oak glaze',
        price: 3200,
        quantity: 1,
      },
    ],
  }
}

// Keep the cart on your own server here.
export async function saveCart(_items: readonly CartItem[]) {}
