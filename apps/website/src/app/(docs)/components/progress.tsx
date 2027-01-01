// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ProgressExamples } from '@/components/feedback/progress/examples'
import { progressPlayground } from '@/components/feedback/progress/playground'
import { ProgressShowcase } from '@/components/feedback/progress/showcase'
import copy from '@/components/feedback/progress/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/progress',
    copy.description,
  )
}

export default function ProgressPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={progressPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ProgressShowcase />}
      title={copy.title}
    >
      <ProgressExamples />
    </ComponentPage>
  )
}
