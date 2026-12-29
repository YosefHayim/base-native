import copy from '@/copy/cart-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { cartScreenPlayground } from '@/docs/playgrounds/cart-screen'
import { describeWords } from '@/docs/screen-words'
import { ShopPhone } from '@/docs/shop-phone'
import { CartScreenExamples } from '@/pages/cart-screen-examples'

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
