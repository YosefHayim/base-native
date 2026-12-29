import copy from '@/copy/dial.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { dialPlayground } from '@/docs/playgrounds/dial'
import { DialExamples } from '@/pages/dial-examples'
import { DialShowcase } from '@/pages/dial-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/dial', copy.description)
}

export default function DialPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={dialPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DialShowcase />}
      title={copy.title}
    >
      <DialExamples />
    </ComponentPage>
  )
}
