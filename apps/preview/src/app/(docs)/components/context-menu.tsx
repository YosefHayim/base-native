import copy from '@/copy/context-menu.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { contextMenuPlayground } from '@/docs/playgrounds/context-menu'
import { ContextMenuPreview } from '@/pages/context-menu-preview'
import { ContextMenuShowcase } from '@/pages/context-menu-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/context-menu',
    copy.description,
  )
}

export default function ContextMenuPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={contextMenuPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ContextMenuShowcase />}
      title={copy.title}
    >
      <ContextMenuPreview />
    </ComponentPage>
  )
}
