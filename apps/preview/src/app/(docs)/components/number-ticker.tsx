import copy from '@/copy/number-ticker.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { numberTickerPlayground } from '@/docs/playgrounds/number-ticker'
import { NumberTickerExamples } from '@/pages/number-ticker-examples'
import { NumberTickerShowcase } from '@/pages/number-ticker-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/number-ticker',
    copy.description,
  )
}

export default function NumberTickerPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={numberTickerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<NumberTickerShowcase />}
      title={copy.title}
    >
      <NumberTickerExamples />
    </ComponentPage>
  )
}
