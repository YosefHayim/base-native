import copy from '@/copy/dot-globe.json'
import { ComponentPage } from '@/docs/component-page'
import { dotGlobePlayground } from '@/docs/playgrounds/dot-globe'
import { DotGlobePreview } from '@/pages/dot-globe-preview'
import { DotGlobeShowcase } from '@/pages/dot-globe-showcase'

export function DotGlobePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dotGlobePlayground}
      previewPath="/preview/dot-globe"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DotGlobeShowcase />}
      title={copy.title}
    >
      <DotGlobePreview />
    </ComponentPage>
  )
}
