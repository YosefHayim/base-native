import copy from '@/copy/number-keypad.json'
import { ComponentPage } from '@/docs/component-page'
import { numberKeypadPlayground } from '@/docs/playgrounds/number-keypad'
import { NumberKeypadPreview } from '@/pages/number-keypad-preview'
import { NumberKeypadShowcase } from '@/pages/number-keypad-showcase'

export function NumberKeypadPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={numberKeypadPlayground}
      previewPath="/preview/number-keypad"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<NumberKeypadShowcase />}
      title={copy.title}
    >
      <NumberKeypadPreview />
    </ComponentPage>
  )
}
