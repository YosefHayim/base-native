// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/typewriter.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { typewriterPlayground } from '@/docs/playgrounds/motion/typewriter'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TypewriterExamples } from '@/examples/motion/typewriter-examples'
import { TypewriterShowcase } from '@/examples/motion/typewriter-showcase'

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
