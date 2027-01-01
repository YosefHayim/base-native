// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { RadioGroupExamples } from '@/components/choices/radio-group/examples'
import { radioGroupPlayground } from '@/components/choices/radio-group/playground'
import { RadioGroupShowcase } from '@/components/choices/radio-group/showcase'
import copy from '@/components/choices/radio-group/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
