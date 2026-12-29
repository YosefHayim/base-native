import copy from '@/copy/section-header.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { sectionHeaderPlayground } from '@/docs/playgrounds/section-header'
import { SectionHeaderExamples } from '@/pages/section-header-examples'
import { SectionHeaderShowcase } from '@/pages/section-header-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/section-header',
    copy.description,
  )
}

export default function SectionHeaderPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={sectionHeaderPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SectionHeaderShowcase />}
      title={copy.title}
    >
      <SectionHeaderExamples />
    </ComponentPage>
  )
}
