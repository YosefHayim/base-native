// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/dial.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { dialPlayground } from '@/docs/playgrounds/sliders/dial'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DialExamples } from '@/examples/sliders/dial-examples'
import { DialShowcase } from '@/examples/sliders/dial-showcase'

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
