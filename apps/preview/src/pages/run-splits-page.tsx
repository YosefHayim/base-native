import copy from '@/copy/run-splits.json'
import { ComponentPage } from '@/docs/component-page'
import { runSplitsPlayground } from '@/docs/playgrounds/run-splits'
import { RunSplitsPreview } from '@/pages/run-splits-preview'
import { RunSplitsShowcase } from '@/pages/run-splits-showcase'

export function RunSplitsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={runSplitsPlayground}
      previewPath="/preview/run-splits"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RunSplitsShowcase />}
      title={copy.title}
    >
      <RunSplitsPreview />
    </ComponentPage>
  )
}
