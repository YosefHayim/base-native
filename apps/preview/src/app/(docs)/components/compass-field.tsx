import copy from '@/copy/compass-field.json'
import placeCopy from '@/copy/my-place.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { compassFieldPlayground } from '@/docs/playgrounds/ai/compass-field'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CompassFieldExamples } from '@/examples/ai/compass-field-examples'
import { CompassFieldShowcase } from '@/examples/ai/compass-field-showcase'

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
