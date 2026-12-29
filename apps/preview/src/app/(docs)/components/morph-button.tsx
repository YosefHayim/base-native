import copy from '@/copy/morph-button.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { morphButtonPlayground } from '@/docs/playgrounds/morph-button'
import { MorphButtonExamples } from '@/pages/morph-button-examples'
import { MorphButtonShowcase } from '@/pages/morph-button-showcase'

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
