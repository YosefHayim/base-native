import copy from '@/copy/marketing-faq-sections.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import {
  MarketingFaqSectionsPreview,
} from '@/pages/marketing-faq-sections-preview'

export function MarketingFaqSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-faq-sections"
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
      <MarketingFaqSectionsPreview />
    </ComponentPage>
  )
}
