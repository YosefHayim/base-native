// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/split-button.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { splitButtonPlayground } from '@/docs/playgrounds/buttons/split-button'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SplitButtonExamples } from '@/examples/buttons/split-button-examples'
import { SplitButtonShowcase } from '@/examples/buttons/split-button-showcase'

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
