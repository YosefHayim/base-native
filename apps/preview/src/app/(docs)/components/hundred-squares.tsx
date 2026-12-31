// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/hundred-squares.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { hundredSquaresPlayground } from '@/docs/playgrounds/charts/hundred-squares'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { HundredSquaresExamples } from '@/examples/charts/hundred-squares-examples'
import { HundredSquaresShowcase } from '@/examples/charts/hundred-squares-showcase'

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
