// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TextEditorsExamples } from '@/components/fields/text-editors/examples'
import { textEditorsPlayground } from '@/components/fields/text-editors/playground'
import { TextEditorsShowcase } from '@/components/fields/text-editors/showcase'
import copy from '@/components/fields/text-editors/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/text-editors',
    copy.description,
  )
}

export default function TextEditorsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={textEditorsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TextEditorsShowcase />}
      title={copy.title}
    >
      <TextEditorsExamples />
    </ComponentPage>
  )
}
