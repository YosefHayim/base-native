import { CompassFieldExamples } from '@/components/ai/compass-field/examples'
import { compassFieldPlayground } from '@/components/ai/compass-field/playground'
import { CompassFieldShowcase } from '@/components/ai/compass-field/showcase'
import copy from '@/components/ai/compass-field/words.json'
import placeCopy from '@/copy/my-place.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/compass-field',
    copy.description,
  )
}

export default function CompassFieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={compassFieldPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
        installStep: placeCopy.phoneStep,
      }}
      showcase={<CompassFieldShowcase />}
      title={copy.title}
    >
      <CompassFieldExamples />
    </ComponentPage>
  )
}
