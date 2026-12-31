// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/tilt-card.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { tiltCardPlayground } from '@/docs/playgrounds/motion/tilt-card'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TiltCardExamples } from '@/examples/motion/tilt-card-examples'
import { TiltCardShowcase } from '@/examples/motion/tilt-card-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/tilt-card',
    copy.description,
  )
}

export default function TiltCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tiltCardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TiltCardShowcase />}
      title={copy.title}
    >
      <TiltCardExamples />
    </ComponentPage>
  )
}
