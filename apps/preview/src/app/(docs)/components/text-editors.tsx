// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/text-editors.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { textEditorsPlayground } from '@/docs/playgrounds/fields/text-editors'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TextEditorsExamples } from '@/examples/fields/text-editors-examples'
import { TextEditorsShowcase } from '@/examples/fields/text-editors-showcase'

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
