// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/flip-card.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { flipCardPlayground } from '@/docs/playgrounds/motion/flip-card'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FlipCardExamples } from '@/examples/motion/flip-card-examples'
import { FlipCardShowcase } from '@/examples/motion/flip-card-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/flip-card',
    copy.description,
  )
}

export default function FlipCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={flipCardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FlipCardShowcase />}
      title={copy.title}
    >
      <FlipCardExamples />
    </ComponentPage>
  )
}
