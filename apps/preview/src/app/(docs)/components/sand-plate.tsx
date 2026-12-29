import copy from '@/copy/sand-plate.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { sandPlatePlayground } from '@/docs/playgrounds/sand-plate'
import { SandPlateExamples } from '@/pages/sand-plate-examples'
import { SandPlateShowcase } from '@/pages/sand-plate-showcase'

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
