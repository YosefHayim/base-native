// Written by `pnpm --filter preview facts`. Take this line out to change the page by hand.
import copy from '@/copy/glass.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { glassPlayground } from '@/docs/playgrounds/layout/glass'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { GlassExamples } from '@/examples/layout/glass-examples'
import { GlassShowcase } from '@/examples/layout/glass-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/glass', copy.description)
}

export default function GlassPage() {
  return (
    <ComponentPage
      askedQuestions={copy.askedQuestions}
      description={copy.description}
      playground={glassPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<GlassShowcase />}
      title={copy.title}
    >
      <GlassExamples />
    </ComponentPage>
  )
}
