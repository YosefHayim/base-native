// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { NumberTickerExamples } from '@/components/motion/number-ticker/examples'
import { numberTickerPlayground } from '@/components/motion/number-ticker/playground'
import { NumberTickerShowcase } from '@/components/motion/number-ticker/showcase'
import copy from '@/components/motion/number-ticker/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
