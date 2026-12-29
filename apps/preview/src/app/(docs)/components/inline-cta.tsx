import copy from '@/copy/inline-cta.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { inlineCtaPlayground } from '@/docs/playgrounds/inline-cta'
import { InlineCtaExamples } from '@/pages/inline-cta-examples'
import { InlineCtaShowcase } from '@/pages/inline-cta-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/inline-cta',
    copy.description,
  )
}

export default function InlineCtaPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={inlineCtaPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<InlineCtaShowcase />}
      title={copy.title}
    >
      <InlineCtaExamples />
    </ComponentPage>
  )
}
