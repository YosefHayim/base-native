import copy from '@/copy/marketing-testimonial-sections.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingTestimonialSectionsPreview } from '@/pages/marketing-testimonial-sections-preview'
import { MarketingTestimonialSectionsShowcase } from '@/pages/marketing-testimonial-sections-showcase'

export function MarketingTestimonialSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-testimonial-sections"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarketingTestimonialSectionsShowcase />}
      title={copy.title}
    >
      <MarketingTestimonialSectionsPreview />
    </ComponentPage>
  )
}
