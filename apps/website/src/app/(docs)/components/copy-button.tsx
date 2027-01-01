// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CopyButtonExamples } from '@/components/buttons/copy-button/examples'
import { copyButtonPlayground } from '@/components/buttons/copy-button/playground'
import { CopyButtonShowcase } from '@/components/buttons/copy-button/showcase'
import copy from '@/components/buttons/copy-button/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/copy-button',
    copy.description,
  )
}

export default function CopyButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={copyButtonPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CopyButtonShowcase />}
      title={copy.title}
    >
      <CopyButtonExamples />
    </ComponentPage>
  )
}
