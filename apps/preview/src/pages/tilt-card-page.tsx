import copy from '@/copy/tilt-card.json'
import { ComponentPage } from '@/docs/component-page'
import { tiltCardPlayground } from '@/docs/playgrounds/tilt-card'
import { TiltCardPreview } from '@/pages/tilt-card-preview'
import { TiltCardShowcase } from '@/pages/tilt-card-showcase'

export function TiltCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tiltCardPlayground}
      previewPath="/preview/tilt-card"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TiltCardShowcase />}
      title={copy.title}
    >
      <TiltCardPreview />
    </ComponentPage>
  )
}
