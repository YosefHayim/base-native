// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/textarea.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { textareaPlayground } from '@/docs/playgrounds/fields/textarea'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TextareaExamples } from '@/examples/fields/textarea-examples'
import { TextareaShowcase } from '@/examples/fields/textarea-showcase'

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
