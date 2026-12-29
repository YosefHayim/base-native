import copy from '@/copy/section-footer.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { sectionFooterPlayground } from '@/docs/playgrounds/section-footer'
import { SectionFooterExamples } from '@/pages/section-footer-examples'
import { SectionFooterShowcase } from '@/pages/section-footer-showcase'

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
