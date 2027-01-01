// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { HundredSquaresExamples } from '@/components/charts/hundred-squares/examples'
import { hundredSquaresPlayground } from '@/components/charts/hundred-squares/playground'
import { HundredSquaresShowcase } from '@/components/charts/hundred-squares/showcase'
import copy from '@/components/charts/hundred-squares/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/hundred-squares',
    copy.description,
  )
}

export default function HundredSquaresPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={hundredSquaresPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<HundredSquaresShowcase />}
      title={copy.title}
    >
      <HundredSquaresExamples />
    </ComponentPage>
  )
}
