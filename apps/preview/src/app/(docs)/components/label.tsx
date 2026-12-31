// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/label.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { labelPlayground } from '@/docs/playgrounds/fields/label'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { LabelExamples } from '@/examples/fields/label-examples'
import { LabelShowcase } from '@/examples/fields/label-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/label', copy.description)
}

export default function LabelPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={labelPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<LabelShowcase />}
      title={copy.title}
    >
      <LabelExamples />
    </ComponentPage>
  )
}
