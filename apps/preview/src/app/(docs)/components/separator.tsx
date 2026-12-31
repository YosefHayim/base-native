// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/separator.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { separatorPlayground } from '@/docs/playgrounds/layout/separator'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SeparatorExamples } from '@/examples/layout/separator-examples'
import { SeparatorShowcase } from '@/examples/layout/separator-showcase'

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
