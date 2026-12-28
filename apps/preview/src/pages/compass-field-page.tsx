import copy from '@/copy/compass-field.json'
import { ComponentPage } from '@/docs/component-page'
import { compassFieldPlayground } from '@/docs/playgrounds/compass-field'
import { CompassFieldPreview } from '@/pages/compass-field-preview'
import { CompassFieldShowcase } from '@/pages/compass-field-showcase'

export function CompassFieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={compassFieldPlayground}
      previewPath="/preview/compass-field"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CompassFieldShowcase />}
      title={copy.title}
    >
      <CompassFieldPreview />
    </ComponentPage>
  )
}
