import { ExamplePaywall } from '@/docs/example-apps/paywall-example'

import { RowPhone } from './row-phone'

export function PaywallPhone() {
  return (
    <RowPhone device="iphone">
      <ExamplePaywall />
    </RowPhone>
  )
}
