import copy from '@/copy/drop-to-add.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { dropToAddPlayground } from '@/docs/playgrounds/drop-to-add'
import { DropToAddPreview } from '@/pages/drop-to-add-preview'
import { DropToAddShowcase } from '@/pages/drop-to-add-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/drop-to-add',
    copy.description,
  )
}

export default function DropToAddPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dropToAddPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DropToAddShowcase />}
      title={copy.title}
    >
      <DropToAddPreview />
    </ComponentPage>
  )
}
