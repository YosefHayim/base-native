import copy from '@/copy/typewriter.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { typewriterPlayground } from '@/docs/playgrounds/typewriter'
import { TypewriterExamples } from '@/pages/typewriter-examples'
import { TypewriterShowcase } from '@/pages/typewriter-showcase'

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
