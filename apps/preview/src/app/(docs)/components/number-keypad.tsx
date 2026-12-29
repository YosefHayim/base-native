import copy from '@/copy/number-keypad.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { numberKeypadPlayground } from '@/docs/playgrounds/number-keypad'
import { NumberKeypadExamples } from '@/pages/number-keypad-examples'
import { NumberKeypadShowcase } from '@/pages/number-keypad-showcase'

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
