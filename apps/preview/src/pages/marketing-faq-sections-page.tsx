import copy from '@/copy/marketing-faq-sections.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingFaqSectionsPreview } from '@/pages/marketing-faq-sections-preview'
import { MarketingFaqSectionsShowcase } from '@/pages/marketing-faq-sections-showcase'

export function MarketingFaqSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-faq-sections"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarketingFaqSectionsShowcase />}
      title={copy.title}
    >
      <MarketingFaqSectionsPreview />
    </ComponentPage>
  )
}
