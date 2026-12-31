// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/inline-cta.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { inlineCtaPlayground } from '@/docs/playgrounds/layout/inline-cta'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { InlineCtaExamples } from '@/examples/layout/inline-cta-examples'
import { InlineCtaShowcase } from '@/examples/layout/inline-cta-showcase'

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
