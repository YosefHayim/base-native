// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/number-keypad.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { numberKeypadPlayground } from '@/docs/playgrounds/fields/number-keypad'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { NumberKeypadExamples } from '@/examples/fields/number-keypad-examples'
import { NumberKeypadShowcase } from '@/examples/fields/number-keypad-showcase'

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
