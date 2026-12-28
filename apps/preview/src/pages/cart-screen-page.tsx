import copy from '@/copy/cart-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { cartScreenPlayground } from '@/docs/playgrounds/cart-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { BuyingFlow } from './buying-flow'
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
      showcase={
        <ScreenPhone hint={copy.hint}>
          <BuyingFlow startsAt="cart" />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <CartScreenPreview />
    </ComponentPage>
  )
}
