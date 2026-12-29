import copy from '@/copy/dot.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { dotPlayground } from '@/docs/playgrounds/dot'
import { DotExamples } from '@/pages/dot-examples'
import { DotShowcase } from '@/pages/dot-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/dot', copy.description)
}

export default function DotPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dotPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DotShowcase />}
      title={copy.title}
    >
      <DotExamples />
    </ComponentPage>
  )
}
