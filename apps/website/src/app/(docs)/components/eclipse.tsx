// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { EclipseExamples } from '@/components/ai/eclipse/examples'
import { eclipsePlayground } from '@/components/ai/eclipse/playground'
import { EclipseShowcase } from '@/components/ai/eclipse/showcase'
import copy from '@/components/ai/eclipse/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/eclipse',
    copy.description,
  )
}

export default function EclipsePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={eclipsePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<EclipseShowcase />}
      title={copy.title}
    >
      <EclipseExamples />
    </ComponentPage>
  )
}
