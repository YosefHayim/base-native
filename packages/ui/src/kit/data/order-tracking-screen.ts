import type {
  OrderArrival,
  OrderCourier,
  TrackedThing,
  TrackingStop,
} from 'touchmade/order-tracking-screen'

interface TrackedOrder {
  orderNumber: string
  arrival: OrderArrival
  stops: TrackingStop[]
  currentStopId: string
  courier: OrderCourier
  things: TrackedThing[]
}

// A sample order. Ask your own server here, and give back the same shape.
export async function loadTrackedOrder(): Promise<TrackedOrder> {
  return {
    orderNumber: '1042',
    arrival: { title: 'Thursday', line: 'Between 9:00 and 12:00' },
    stops: [
      { id: 'packed', title: 'Packed', time: 'Tue 16:20' },
      { id: 'road', title: 'On its way', time: 'Wed 07:45' },
      { id: 'courier', title: 'With the courier' },
      { id: 'door', title: 'At your door' },
    ],
    currentStopId: 'road',
    courier: { name: 'Karim', line: 'Brings it to you' },
    things: [
      { id: 'mug', title: 'Blue mug', line: '2 pieces' },
      { id: 'bowl', title: 'Breakfast bowl', line: '1 piece' },
    ],
  }
}
