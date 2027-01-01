// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SectionHeaderExamples } from '@/components/layout/section-header/examples'
import { sectionHeaderPlayground } from '@/components/layout/section-header/playground'
import { SectionHeaderShowcase } from '@/components/layout/section-header/showcase'
import copy from '@/components/layout/section-header/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
