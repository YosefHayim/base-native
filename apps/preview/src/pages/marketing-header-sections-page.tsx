import copy from '@/copy/marketing-header-sections.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingHeaderSectionsPreview } from '@/pages/marketing-header-sections-preview'

export function MarketingHeaderSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-header-sections"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MarketingHeaderSectionsPreview />
    </ComponentPage>
  )
}
