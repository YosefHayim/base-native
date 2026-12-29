import copy from '@/copy/entrance.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { entrancePlayground } from '@/docs/playgrounds/entrance'
import { EntranceExamples } from '@/pages/entrance-examples'
import { EntranceShowcase } from '@/pages/entrance-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/entrance',
    copy.description,
  )
}

export default function EntrancePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={entrancePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<EntranceShowcase />}
      title={copy.title}
    >
      <EntranceExamples />
    </ComponentPage>
  )
}
