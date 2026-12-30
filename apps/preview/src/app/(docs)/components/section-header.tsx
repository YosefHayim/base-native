// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/section-header.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { sectionHeaderPlayground } from '@/docs/playgrounds/layout/section-header'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SectionHeaderExamples } from '@/examples/layout/section-header-examples'
import { SectionHeaderShowcase } from '@/examples/layout/section-header-showcase'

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
