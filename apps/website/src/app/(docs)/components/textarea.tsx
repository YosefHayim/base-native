// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TextareaExamples } from '@/components/fields/textarea/examples'
import { textareaPlayground } from '@/components/fields/textarea/playground'
import { TextareaShowcase } from '@/components/fields/textarea/showcase'
import copy from '@/components/fields/textarea/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/textarea',
    copy.description,
  )
}

export default function TextareaPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={textareaPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TextareaShowcase />}
      title={copy.title}
    >
      <TextareaExamples />
    </ComponentPage>
  )
}
