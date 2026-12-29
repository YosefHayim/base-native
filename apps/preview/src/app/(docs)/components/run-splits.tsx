import copy from '@/copy/run-splits.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { runSplitsPlayground } from '@/docs/playgrounds/run-splits'
import { RunSplitsExamples } from '@/pages/run-splits-examples'
import { RunSplitsShowcase } from '@/pages/run-splits-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/run-splits',
    copy.description,
  )
}

export default function RunSplitsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={runSplitsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RunSplitsShowcase />}
      title={copy.title}
    >
      <RunSplitsExamples />
    </ComponentPage>
  )
}
