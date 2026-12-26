import copy from '@/copy/card-wallet.json'
import { ComponentPage } from '@/docs/component-page'
import { CardWalletPreview } from '@/pages/card-wallet-preview'
import { CardWalletShowcase } from '@/pages/card-wallet-showcase'

export function CardWalletPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/card-wallet"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CardWalletShowcase />}
      title={copy.title}
    >
      <CardWalletPreview />
    </ComponentPage>
  )
}
