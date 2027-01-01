// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SectionFooterExamples } from '@/components/layout/section-footer/examples'
import { sectionFooterPlayground } from '@/components/layout/section-footer/playground'
import { SectionFooterShowcase } from '@/components/layout/section-footer/showcase'
import copy from '@/components/layout/section-footer/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/section-footer',
    copy.description,
  )
}

export default function SectionFooterPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={sectionFooterPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SectionFooterShowcase />}
      title={copy.title}
    >
      <SectionFooterExamples />
    </ComponentPage>
  )
}
