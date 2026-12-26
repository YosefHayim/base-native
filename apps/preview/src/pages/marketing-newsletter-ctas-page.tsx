import copy from '@/copy/marketing-newsletter-ctas.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingNewsletterCtaPreview } from '@/pages/marketing-newsletter-ctas-preview'
import { MarketingNewsletterCtasShowcase } from '@/pages/marketing-newsletter-ctas-showcase'

export function MarketingNewsletterCtaPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-newsletter-ctas"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarketingNewsletterCtasShowcase />}
      title={copy.title}
    >
      <MarketingNewsletterCtaPreview />
    </ComponentPage>
  )
}
