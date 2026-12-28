import copy from '@/copy/eclipse.json'
import { ComponentPage } from '@/docs/component-page'
import { eclipsePlayground } from '@/docs/playgrounds/eclipse'
import { EclipsePreview } from '@/pages/eclipse-preview'
import { EclipseShowcase } from '@/pages/eclipse-showcase'

export function EclipsePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={eclipsePlayground}
      previewPath="/preview/eclipse"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<EclipseShowcase />}
      title={copy.title}
    >
      <EclipsePreview />
    </ComponentPage>
  )
}
