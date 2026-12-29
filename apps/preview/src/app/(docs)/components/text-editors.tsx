import copy from '@/copy/text-editors.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { textEditorsPlayground } from '@/docs/playgrounds/text-editors'
import { TextEditorsExamples } from '@/pages/text-editors-examples'
import { TextEditorsShowcase } from '@/pages/text-editors-showcase'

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
