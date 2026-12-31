// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/card-wallet.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { cardWalletPlayground } from '@/docs/playgrounds/play/card-wallet'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CardWalletExamples } from '@/examples/play/card-wallet-examples'
import { CardWalletShowcase } from '@/examples/play/card-wallet-showcase'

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
