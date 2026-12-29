import copy from '@/copy/flying-progress.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { flyingProgressPlayground } from '@/docs/playgrounds/flying-progress'
import { FlyingProgressPreview } from '@/pages/flying-progress-preview'
import { FlyingProgressShowcase } from '@/pages/flying-progress-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/flying-progress',
    copy.description,
  )
}

export default function FlyingProgressPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={flyingProgressPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FlyingProgressShowcase />}
      title={copy.title}
    >
      <FlyingProgressPreview />
    </ComponentPage>
  )
}
