// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/radio-group.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { radioGroupPlayground } from '@/docs/playgrounds/choices/radio-group'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { RadioGroupExamples } from '@/examples/choices/radio-group-examples'
import { RadioGroupShowcase } from '@/examples/choices/radio-group-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/radio-group',
    copy.description,
  )
}

export default function RadioGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={radioGroupPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RadioGroupShowcase />}
      title={copy.title}
    >
      <RadioGroupExamples />
    </ComponentPage>
  )
}
