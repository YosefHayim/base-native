// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ContextMenuExamples } from '@/components/overlays/context-menu/examples'
import { contextMenuPlayground } from '@/components/overlays/context-menu/playground'
import { ContextMenuShowcase } from '@/components/overlays/context-menu/showcase'
import copy from '@/components/overlays/context-menu/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
