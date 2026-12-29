import copy from '@/copy/dot-globe.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { dotGlobePlayground } from '@/docs/playgrounds/dot-globe'
import { DotGlobePreview } from '@/pages/dot-globe-preview'
import { DotGlobeShowcase } from '@/pages/dot-globe-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/dot-globe',
    copy.description,
  )
}

export default function DotGlobePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dotGlobePlayground}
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
