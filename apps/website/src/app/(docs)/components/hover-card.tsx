// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { HoverCardExamples } from '@/components/overlays/hover-card/examples'
import { hoverCardPlayground } from '@/components/overlays/hover-card/playground'
import { HoverCardShowcase } from '@/components/overlays/hover-card/showcase'
import copy from '@/components/overlays/hover-card/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
