import copy from '@/copy/section-list.json'
import { ComponentPage } from '@/docs/component-page'
import { SectionListPreview } from '@/pages/section-list-preview'
import { SectionListShowcase } from '@/pages/section-list-showcase'

export function SectionListPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/section-list"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SectionListShowcase />}
      title={copy.title}
    >
      <SectionListPreview />
    </ComponentPage>
  )
}
