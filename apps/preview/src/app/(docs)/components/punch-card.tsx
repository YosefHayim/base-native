import copy from '@/copy/punch-card.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { punchCardPlayground } from '@/docs/playgrounds/punch-card'
import { PunchCardPreview } from '@/pages/punch-card-preview'
import { PunchCardShowcase } from '@/pages/punch-card-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/punch-card',
    copy.description,
  )
}

export default function PunchCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={punchCardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PunchCardShowcase />}
      title={copy.title}
    >
      <PunchCardPreview />
    </ComponentPage>
  )
}
