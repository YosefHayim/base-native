import copy from '@/copy/section-footer.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { SectionFooterPreview } from '@/pages/section-footer-preview'

export function SectionFooterPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/section-footer"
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
      <SectionFooterPreview />
    </ComponentPage>
  )
}
