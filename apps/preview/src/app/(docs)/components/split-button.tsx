import copy from '@/copy/split-button.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { splitButtonPlayground } from '@/docs/playgrounds/split-button'
import { SplitButtonExamples } from '@/pages/split-button-examples'
import { SplitButtonShowcase } from '@/pages/split-button-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/split-button',
    copy.description,
  )
}

export default function SplitButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={splitButtonPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SplitButtonShowcase />}
      title={copy.title}
    >
      <SplitButtonExamples />
    </ComponentPage>
  )
}
