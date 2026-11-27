import copy from '@/copy/marketing-social-proof-sections.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MarketingSocialProofSectionsPreview } from '@/pages/marketing-social-proof-sections-preview'

export function MarketingSocialProofSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-social-proof-sections"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <MarketingSocialProofSectionsPreview />
    </ComponentPage>
  )
}
