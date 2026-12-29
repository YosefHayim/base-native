import copy from '@/copy/section-list.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { sectionListPlayground } from '@/docs/playgrounds/section-list'
import { SectionListExamples } from '@/pages/section-list-examples'
import { SectionListShowcase } from '@/pages/section-list-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/section-list',
    copy.description,
  )
}

export default function SectionListPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={sectionListPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SectionListShowcase />}
      title={copy.title}
    >
      <SectionListExamples />
    </ComponentPage>
  )
}
