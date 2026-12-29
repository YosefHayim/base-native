import copy from '@/copy/flag.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { flagPlayground } from '@/docs/playgrounds/flag'
import { FlagPreview } from '@/pages/flag-preview'
import { FlagShowcase } from '@/pages/flag-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/flag', copy.description)
}

export default function FlagPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={flagPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FlagShowcase />}
      title={copy.title}
    >
      <FlagPreview />
    </ComponentPage>
  )
}
