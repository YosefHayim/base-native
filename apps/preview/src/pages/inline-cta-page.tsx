import copy from '@/copy/inline-cta.json'
import { ComponentPage } from '@/docs/component-page'
import { inlineCtaPlayground } from '@/docs/playgrounds/inline-cta'
import { InlineCtaPreview } from '@/pages/inline-cta-preview'
import { InlineCtaShowcase } from '@/pages/inline-cta-showcase'

export function InlineCtaPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={inlineCtaPlayground}
      previewPath="/preview/inline-cta"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<InlineCtaShowcase />}
      title={copy.title}
    >
      <InlineCtaPreview />
    </ComponentPage>
  )
}
