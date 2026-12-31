// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/section-list.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { sectionListPlayground } from '@/docs/playgrounds/lists-and-tables/section-list'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SectionListExamples } from '@/examples/lists-and-tables/section-list-examples'
import { SectionListShowcase } from '@/examples/lists-and-tables/section-list-showcase'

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
