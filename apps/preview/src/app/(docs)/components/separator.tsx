import copy from '@/copy/separator.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { separatorPlayground } from '@/docs/playgrounds/separator'
import { SeparatorExamples } from '@/pages/separator-examples'
import { SeparatorShowcase } from '@/pages/separator-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/separator',
    copy.description,
  )
}

export default function SeparatorPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={separatorPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SeparatorShowcase />}
      title={copy.title}
    >
      <SeparatorExamples />
    </ComponentPage>
  )
}
