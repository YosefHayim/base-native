import copy from '@/copy/card-wallet.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { cardWalletPlayground } from '@/docs/playgrounds/card-wallet'
import { CardWalletExamples } from '@/pages/card-wallet-examples'
import { CardWalletShowcase } from '@/pages/card-wallet-showcase'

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
