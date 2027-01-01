// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MorphButtonExamples } from '@/components/buttons/morph-button/examples'
import { morphButtonPlayground } from '@/components/buttons/morph-button/playground'
import { MorphButtonShowcase } from '@/components/buttons/morph-button/showcase'
import copy from '@/components/buttons/morph-button/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
