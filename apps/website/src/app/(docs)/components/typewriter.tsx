// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TypewriterExamples } from '@/components/motion/typewriter/examples'
import { typewriterPlayground } from '@/components/motion/typewriter/playground'
import { TypewriterShowcase } from '@/components/motion/typewriter/showcase'
import copy from '@/components/motion/typewriter/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/typewriter',
    copy.description,
  )
}

export default function TypewriterPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={typewriterPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TypewriterShowcase />}
      title={copy.title}
    >
      <TypewriterExamples />
    </ComponentPage>
  )
}
