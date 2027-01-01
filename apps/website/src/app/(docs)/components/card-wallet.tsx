// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CardWalletExamples } from '@/components/play/card-wallet/examples'
import { cardWalletPlayground } from '@/components/play/card-wallet/playground'
import { CardWalletShowcase } from '@/components/play/card-wallet/showcase'
import copy from '@/components/play/card-wallet/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/card-wallet',
    copy.description,
  )
}

export default function CardWalletPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={cardWalletPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CardWalletShowcase />}
      title={copy.title}
    >
      <CardWalletExamples />
    </ComponentPage>
  )
}
