// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FlyingProgressExamples } from '@/components/feedback/flying-progress/examples'
import { flyingProgressPlayground } from '@/components/feedback/flying-progress/playground'
import { FlyingProgressShowcase } from '@/components/feedback/flying-progress/showcase'
import copy from '@/components/feedback/flying-progress/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/flying-progress',
    copy.description,
  )
}

export default function FlyingProgressPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={flyingProgressPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FlyingProgressShowcase />}
      title={copy.title}
    >
      <FlyingProgressExamples />
    </ComponentPage>
  )
}
