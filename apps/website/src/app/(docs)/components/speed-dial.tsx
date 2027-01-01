// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SpeedDialExamples } from '@/components/buttons/speed-dial/examples'
import { speedDialPlayground } from '@/components/buttons/speed-dial/playground'
import { SpeedDialShowcase } from '@/components/buttons/speed-dial/showcase'
import copy from '@/components/buttons/speed-dial/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/speed-dial',
    copy.description,
  )
}

export default function SpeedDialPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={speedDialPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SpeedDialShowcase />}
      title={copy.title}
    >
      <SpeedDialExamples />
    </ComponentPage>
  )
}
