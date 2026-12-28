import copy from '@/copy/number-ticker.json'
import { ComponentPage } from '@/docs/component-page'
import { numberTickerPlayground } from '@/docs/playgrounds/number-ticker'
import { NumberTickerPreview } from '@/pages/number-ticker-preview'
import { NumberTickerShowcase } from '@/pages/number-ticker-showcase'

export function NumberTickerPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={numberTickerPlayground}
      previewPath="/preview/number-ticker"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<NumberTickerShowcase />}
      title={copy.title}
    >
      <NumberTickerPreview />
    </ComponentPage>
  )
}
