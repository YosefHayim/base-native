// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MovingBackgroundExamples } from '@/components/motion/moving-background/examples'
import { movingBackgroundPlayground } from '@/components/motion/moving-background/playground'
import { MovingBackgroundShowcase } from '@/components/motion/moving-background/showcase'
import copy from '@/components/motion/moving-background/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
