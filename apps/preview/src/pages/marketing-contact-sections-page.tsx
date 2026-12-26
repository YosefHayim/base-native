import copy from '@/copy/marketing-contact-sections.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingContactSectionsPreview } from '@/pages/marketing-contact-sections-preview'
import { MarketingContactSectionsShowcase } from '@/pages/marketing-contact-sections-showcase'

export function MarketingContactSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-contact-sections"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarketingContactSectionsShowcase />}
      title={copy.title}
    >
      <MarketingContactSectionsPreview />
    </ComponentPage>
  )
}
