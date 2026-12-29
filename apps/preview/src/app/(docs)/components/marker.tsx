import copy from '@/copy/marker.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { markerPlayground } from '@/docs/playgrounds/marker'
import { MarkerPreview } from '@/pages/marker-preview'
import { MarkerShowcase } from '@/pages/marker-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/marker',
    copy.description,
  )
}

export default function MarkerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={markerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarkerShowcase />}
      title={copy.title}
    >
      <MarkerPreview />
    </ComponentPage>
  )
}
