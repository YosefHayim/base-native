import copy from '@/copy/hover-card.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { hoverCardPlayground } from '@/docs/playgrounds/hover-card'
import { HoverCardExamples } from '@/pages/hover-card-examples'
import { HoverCardShowcase } from '@/pages/hover-card-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/hover-card',
    copy.description,
  )
}

export default function HoverCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={hoverCardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<HoverCardShowcase />}
      title={copy.title}
    >
      <HoverCardExamples />
    </ComponentPage>
  )
}
