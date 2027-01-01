// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ButtonGroupExamples } from '@/components/buttons/button-group/examples'
import { buttonGroupPlayground } from '@/components/buttons/button-group/playground'
import { ButtonGroupShowcase } from '@/components/buttons/button-group/showcase'
import copy from '@/components/buttons/button-group/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/button-group',
    copy.description,
  )
}

export default function ButtonGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={buttonGroupPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ButtonGroupShowcase />}
      title={copy.title}
    >
      <ButtonGroupExamples />
    </ComponentPage>
  )
}
