// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/section-footer.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { sectionFooterPlayground } from '@/docs/playgrounds/layout/section-footer'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SectionFooterExamples } from '@/examples/layout/section-footer-examples'
import { SectionFooterShowcase } from '@/examples/layout/section-footer-showcase'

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
