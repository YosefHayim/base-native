import copy from '@/copy/hundred-squares.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { hundredSquaresPlayground } from '@/docs/playgrounds/hundred-squares'
import { HundredSquaresExamples } from '@/pages/hundred-squares-examples'
import { HundredSquaresShowcase } from '@/pages/hundred-squares-showcase'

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
