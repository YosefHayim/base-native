import copy from '@/copy/label.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { labelPlayground } from '@/docs/playgrounds/label'
import { LabelExamples } from '@/pages/label-examples'
import { LabelShowcase } from '@/pages/label-showcase'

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
