import copy from '@/copy/flock.json'
import { ComponentPage } from '@/docs/component-page'
import { flockPlayground } from '@/docs/playgrounds/flock'
import { FlockPreview } from '@/pages/flock-preview'
import { FlockShowcase } from '@/pages/flock-showcase'

export function FlockPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={flockPlayground}
      previewPath="/preview/flock"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FlockShowcase />}
      title={copy.title}
    >
      <FlockPreview />
    </ComponentPage>
  )
}
