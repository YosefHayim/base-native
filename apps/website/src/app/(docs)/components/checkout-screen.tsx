import copy from '@/copy/checkout-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { checkoutScreenPlayground } from '@/docs/playgrounds/screens/checkout-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ShopPhone } from '@/docs/stages/shop-phone'
import { CheckoutPaymentTable } from '@/examples/screens/checkout-payment-table'
import { CheckoutScreenExamples } from '@/examples/screens/checkout-screen-examples'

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
