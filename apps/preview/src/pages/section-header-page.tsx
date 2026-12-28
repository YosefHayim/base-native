import copy from '@/copy/section-header.json'
import { ComponentPage } from '@/docs/component-page'
import { sectionHeaderPlayground } from '@/docs/playgrounds/section-header'
import { SectionHeaderPreview } from '@/pages/section-header-preview'
import { SectionHeaderShowcase } from '@/pages/section-header-showcase'

export function SectionHeaderPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={sectionHeaderPlayground}
      previewPath="/preview/section-header"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SectionHeaderShowcase />}
      title={copy.title}
    >
      <SectionHeaderPreview />
    </ComponentPage>
  )
}
