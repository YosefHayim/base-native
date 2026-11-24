import copy from '@/copy/filter-bar.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { FilterBarPreview } from '@/pages/filter-bar-preview'

export function FilterBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/filter-bar"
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
      <FilterBarPreview />
    </ComponentPage>
  )
}
