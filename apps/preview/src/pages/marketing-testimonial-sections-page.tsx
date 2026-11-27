import copy from '@/copy/marketing-testimonial-sections.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MarketingTestimonialSectionsPreview } from '@/pages/marketing-testimonial-sections-preview'

export function MarketingTestimonialSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-testimonial-sections"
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
      <MarketingTestimonialSectionsPreview />
    </ComponentPage>
  )
}
