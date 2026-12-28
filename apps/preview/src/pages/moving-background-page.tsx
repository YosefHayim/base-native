import copy from '@/copy/moving-background.json'
import { ComponentPage } from '@/docs/component-page'
import { movingBackgroundPlayground } from '@/docs/playgrounds/moving-background'
import { MovingBackgroundPreview } from '@/pages/moving-background-preview'
import { MovingBackgroundShowcase } from '@/pages/moving-background-showcase'

export function MovingBackgroundPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={movingBackgroundPlayground}
      previewPath="/preview/moving-background"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MovingBackgroundShowcase />}
      title={copy.title}
    >
      <MovingBackgroundPreview />
    </ComponentPage>
  )
}
