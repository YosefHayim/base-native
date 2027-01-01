import { CheckoutScreenExamples } from '@/components/screens/checkout-screen/examples'
import { CheckoutPaymentTable } from '@/components/screens/checkout-screen/payment-table'
import { checkoutScreenPlayground } from '@/components/screens/checkout-screen/playground'
import copy from '@/components/screens/checkout-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ShopPhone } from '@/docs/stages/shop-phone'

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
