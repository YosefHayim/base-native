import copy from '@/copy/textarea.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { textareaPlayground } from '@/docs/playgrounds/textarea'
import { TextareaExamples } from '@/pages/textarea-examples'
import { TextareaShowcase } from '@/pages/textarea-showcase'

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
