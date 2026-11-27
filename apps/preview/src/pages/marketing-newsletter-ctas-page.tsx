import copy from '@/copy/marketing-newsletter-ctas.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import {
  MarketingNewsletterCtaPreview,
} from '@/pages/marketing-newsletter-ctas-preview'

export function MarketingNewsletterCtaPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-newsletter-ctas"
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
      <MarketingNewsletterCtaPreview />
    </ComponentPage>
  )
}
