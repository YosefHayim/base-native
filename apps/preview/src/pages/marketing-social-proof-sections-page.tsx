import copy from '@/copy/marketing-social-proof-sections.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingSocialProofSectionsPreview } from '@/pages/marketing-social-proof-sections-preview'
import { MarketingSocialProofSectionsShowcase } from '@/pages/marketing-social-proof-sections-showcase'

export function MarketingSocialProofSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-social-proof-sections"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarketingSocialProofSectionsShowcase />}
      title={copy.title}
    >
      <MarketingSocialProofSectionsPreview />
    </ComponentPage>
  )
}
