import { ShopWalk } from '@/walks/shop-walk'
import type { ShopStart } from '@/walks/use-shop'

import { WalkPhone } from './walk-phone'

interface ShopPhoneProps {
  startsAt: ShopStart
}

// The shop, opened at the screen of a page.
export function ShopPhone({ startsAt }: ShopPhoneProps) {
  return (
    <WalkPhone
      showWalk={function showShop({ onLightSignsChange: _, ...settings }) {
        return <ShopWalk startsAt={startsAt} {...settings} />
      }}
    />
  )
}
