import copy from '@/copy/turning-medal.json'
import { ComponentPage } from '@/docs/component-page'
import { turningMedalPlayground } from '@/docs/playgrounds/turning-medal'
import { TurningMedalPreview } from '@/pages/turning-medal-preview'
import { TurningMedalShowcase } from '@/pages/turning-medal-showcase'

export function TurningMedalPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={turningMedalPlayground}
      previewPath="/preview/turning-medal"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TurningMedalShowcase />}
      title={copy.title}
    >
      <TurningMedalPreview />
    </ComponentPage>
  )
}
