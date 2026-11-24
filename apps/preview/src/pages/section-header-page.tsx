import copy from '@/copy/section-header.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { SectionHeaderPreview } from '@/pages/section-header-preview'

export function SectionHeaderPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/section-header"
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
      <SectionHeaderPreview />
    </ComponentPage>
  )
}
