// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/moving-background.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { movingBackgroundPlayground } from '@/docs/playgrounds/motion/moving-background'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MovingBackgroundExamples } from '@/examples/motion/moving-background-examples'
import { MovingBackgroundShowcase } from '@/examples/motion/moving-background-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/moving-background',
    copy.description,
  )
}

export default function MovingBackgroundPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={movingBackgroundPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MovingBackgroundShowcase />}
      title={copy.title}
    >
      <MovingBackgroundExamples />
    </ComponentPage>
  )
}
