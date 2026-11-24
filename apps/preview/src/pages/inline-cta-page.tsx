import copy from '@/copy/inline-cta.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { InlineCtaPreview } from '@/pages/inline-cta-preview'

export function InlineCtaPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/inline-cta"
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
      <InlineCtaPreview />
    </ComponentPage>
  )
}
