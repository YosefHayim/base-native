// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/context-menu.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { contextMenuPlayground } from '@/docs/playgrounds/overlays/context-menu'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ContextMenuExamples } from '@/examples/overlays/context-menu-examples'
import { ContextMenuShowcase } from '@/examples/overlays/context-menu-showcase'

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
      <ContextMenuExamples />
    </ComponentPage>
  )
}
