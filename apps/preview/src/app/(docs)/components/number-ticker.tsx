// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/number-ticker.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { numberTickerPlayground } from '@/docs/playgrounds/motion/number-ticker'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { NumberTickerExamples } from '@/examples/motion/number-ticker-examples'
import { NumberTickerShowcase } from '@/examples/motion/number-ticker-showcase'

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
