// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SectionListExamples } from '@/components/lists-and-tables/section-list/examples'
import { sectionListPlayground } from '@/components/lists-and-tables/section-list/playground'
import { SectionListShowcase } from '@/components/lists-and-tables/section-list/showcase'
import copy from '@/components/lists-and-tables/section-list/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
