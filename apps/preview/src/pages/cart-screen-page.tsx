import copy from '@/copy/cart-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { cartScreenPlayground } from '@/docs/playgrounds/cart-screen'
import { describeWords } from '@/docs/screen-words'
import { ShopPhone } from '@/docs/shop-phone'

import { CartScreenPreview } from './cart-screen-preview'

export function CartScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={cartScreenPlayground}
      previewPath="/preview/cart-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('CartWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ShopPhone startsAt="cart" />}
      title={copy.title}
    >
      <CartScreenPreview />
    </ComponentPage>
  )
}
