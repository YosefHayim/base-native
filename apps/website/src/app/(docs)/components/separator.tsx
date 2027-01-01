// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SeparatorExamples } from '@/components/layout/separator/examples'
import { separatorPlayground } from '@/components/layout/separator/playground'
import { SeparatorShowcase } from '@/components/layout/separator/showcase'
import copy from '@/components/layout/separator/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
