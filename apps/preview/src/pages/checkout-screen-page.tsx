import copy from '@/copy/checkout-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { checkoutScreenPlayground } from '@/docs/playgrounds/checkout-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { BuyingFlow } from './buying-flow'
import { CheckoutPaymentTable } from './checkout-payment-table'
import { CheckoutScreenPreview } from './checkout-screen-preview'

export function CheckoutScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={checkoutScreenPlayground}
      previewPath="/preview/checkout-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('CheckoutWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <BuyingFlow startsAt="checkout" />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <CheckoutScreenPreview />
      <CheckoutPaymentTable />
    </ComponentPage>
  )
}
