// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { GlassExamples } from '@/components/layout/glass/examples'
import { glassPlayground } from '@/components/layout/glass/playground'
import { GlassShowcase } from '@/components/layout/glass/showcase'
import copy from '@/components/layout/glass/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
