import copy from '@/copy/marketing-contact-sections.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingContactSectionsPreview } from '@/pages/marketing-contact-sections-preview'

export function MarketingContactSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-contact-sections"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MarketingContactSectionsPreview />
    </ComponentPage>
  )
}
