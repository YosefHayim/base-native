// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { InlineCtaExamples } from '@/components/layout/inline-cta/examples'
import { inlineCtaPlayground } from '@/components/layout/inline-cta/playground'
import { InlineCtaShowcase } from '@/components/layout/inline-cta/showcase'
import copy from '@/components/layout/inline-cta/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
