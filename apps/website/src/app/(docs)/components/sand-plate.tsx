// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SandPlateExamples } from '@/components/ai/sand-plate/examples'
import { sandPlatePlayground } from '@/components/ai/sand-plate/playground'
import { SandPlateShowcase } from '@/components/ai/sand-plate/showcase'
import copy from '@/components/ai/sand-plate/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/sand-plate',
    copy.description,
  )
}

export default function SandPlatePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={sandPlatePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SandPlateShowcase />}
      title={copy.title}
    >
      <SandPlateExamples />
    </ComponentPage>
  )
}
