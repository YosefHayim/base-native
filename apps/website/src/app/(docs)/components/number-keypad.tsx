// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { NumberKeypadExamples } from '@/components/fields/number-keypad/examples'
import { numberKeypadPlayground } from '@/components/fields/number-keypad/playground'
import { NumberKeypadShowcase } from '@/components/fields/number-keypad/showcase'
import copy from '@/components/fields/number-keypad/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/number-keypad',
    copy.description,
  )
}

export default function NumberKeypadPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={numberKeypadPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<NumberKeypadShowcase />}
      title={copy.title}
    >
      <NumberKeypadExamples />
    </ComponentPage>
  )
}
