import copy from '@/copy/compass-field.json'
import placeCopy from '@/copy/my-place.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { compassFieldPlayground } from '@/docs/playgrounds/compass-field'
import { CompassFieldExamples } from '@/pages/compass-field-examples'
import { CompassFieldShowcase } from '@/pages/compass-field-showcase'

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
