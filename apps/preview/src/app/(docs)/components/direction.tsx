import copy from '@/copy/direction.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { directionPlayground } from '@/docs/playgrounds/direction'
import { DirectionPreview } from '@/pages/direction-preview'
import { DirectionShowcase } from '@/pages/direction-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/direction',
    copy.description,
  )
}

export default function DirectionPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={directionPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DirectionShowcase />}
      title={copy.title}
    >
      <DirectionPreview />
    </ComponentPage>
  )
}
