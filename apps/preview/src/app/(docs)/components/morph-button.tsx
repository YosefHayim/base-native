// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/morph-button.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { morphButtonPlayground } from '@/docs/playgrounds/buttons/morph-button'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MorphButtonExamples } from '@/examples/buttons/morph-button-examples'
import { MorphButtonShowcase } from '@/examples/buttons/morph-button-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/morph-button',
    copy.description,
  )
}

export default function MorphButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={morphButtonPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MorphButtonShowcase />}
      title={copy.title}
    >
      <MorphButtonExamples />
    </ComponentPage>
  )
}
