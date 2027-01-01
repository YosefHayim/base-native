import { CartScreenExamples } from '@/components/screens/cart-screen/examples'
import { cartScreenPlayground } from '@/components/screens/cart-screen/playground'
import copy from '@/components/screens/cart-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ShopPhone } from '@/docs/stages/shop-phone'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/cart-screen',
    copy.description,
  )
}

export default function CartScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={cartScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('CartWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ShopPhone startsAt="cart" />}
      title={copy.title}
    >
      <CartScreenExamples />
    </ComponentPage>
  )
}
