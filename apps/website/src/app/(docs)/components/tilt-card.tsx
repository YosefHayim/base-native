// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TiltCardExamples } from '@/components/motion/tilt-card/examples'
import { tiltCardPlayground } from '@/components/motion/tilt-card/playground'
import { TiltCardShowcase } from '@/components/motion/tilt-card/showcase'
import copy from '@/components/motion/tilt-card/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
