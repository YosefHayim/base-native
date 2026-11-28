import copy from '@/copy/direction.json'
import { ComponentPage } from '@/docs/component-page'
import { DirectionPreview } from '@/pages/direction-preview'

export function DirectionPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/direction"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <DirectionPreview />
    </ComponentPage>
  )
}
