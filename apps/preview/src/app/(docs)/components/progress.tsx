import copy from '@/copy/progress.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { progressPlayground } from '@/docs/playgrounds/progress'
import { ProgressExamples } from '@/pages/progress-examples'
import { ProgressShowcase } from '@/pages/progress-showcase'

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
      showcase={<ProgressShowcase />}
      description={copy.description}
      playground={progressPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <ProgressExamples />
    </ComponentPage>
  )
}
