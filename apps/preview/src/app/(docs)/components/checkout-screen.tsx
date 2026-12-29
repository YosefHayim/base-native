import copy from '@/copy/checkout-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { checkoutScreenPlayground } from '@/docs/playgrounds/checkout-screen'
import { describeWords } from '@/docs/screen-words'
import { ShopPhone } from '@/docs/shop-phone'
import { CheckoutPaymentTable } from '@/pages/checkout-payment-table'
import { CheckoutScreenExamples } from '@/pages/checkout-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/checkout-screen',
    copy.description,
  )
}

export default function CheckoutScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={checkoutScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('CheckoutWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ShopPhone startsAt="checkout" />}
      title={copy.title}
    >
      <CheckoutScreenExamples />
      <CheckoutPaymentTable />
    </ComponentPage>
  )
}
