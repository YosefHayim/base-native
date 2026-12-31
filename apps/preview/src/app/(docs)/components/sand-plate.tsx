// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/sand-plate.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { sandPlatePlayground } from '@/docs/playgrounds/ai/sand-plate'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SandPlateExamples } from '@/examples/ai/sand-plate-examples'
import { SandPlateShowcase } from '@/examples/ai/sand-plate-showcase'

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
