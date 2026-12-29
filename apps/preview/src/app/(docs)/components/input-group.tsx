import copy from '@/copy/input-group.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { inputGroupPlayground } from '@/docs/playgrounds/input-group'
import { InputGroupPreview } from '@/pages/input-group-preview'
import { InputGroupShowcase } from '@/pages/input-group-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/input-group',
    copy.description,
  )
}

export default function InputGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={inputGroupPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<InputGroupShowcase />}
      title={copy.title}
    >
      <InputGroupPreview />
    </ComponentPage>
  )
}
