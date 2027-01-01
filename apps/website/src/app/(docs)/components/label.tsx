// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { LabelExamples } from '@/components/fields/label/examples'
import { labelPlayground } from '@/components/fields/label/playground'
import { LabelShowcase } from '@/components/fields/label/showcase'
import copy from '@/components/fields/label/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
