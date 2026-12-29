import copy from '@/copy/turning-medal.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { turningMedalPlayground } from '@/docs/playgrounds/turning-medal'
import { TurningMedalPreview } from '@/pages/turning-medal-preview'
import { TurningMedalShowcase } from '@/pages/turning-medal-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/turning-medal',
    copy.description,
  )
}

export default function TurningMedalPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={turningMedalPlayground}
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
