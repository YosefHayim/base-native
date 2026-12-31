// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/hover-card.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { hoverCardPlayground } from '@/docs/playgrounds/overlays/hover-card'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { HoverCardExamples } from '@/examples/overlays/hover-card-examples'
import { HoverCardShowcase } from '@/examples/overlays/hover-card-showcase'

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
