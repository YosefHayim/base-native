// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ActionSheetExamples } from '@/components/overlays/action-sheet/examples'
import { actionSheetPlayground } from '@/components/overlays/action-sheet/playground'
import { ActionSheetShowcase } from '@/components/overlays/action-sheet/showcase'
import copy from '@/components/overlays/action-sheet/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/action-sheet',
    copy.description,
  )
}

export default function ActionSheetPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={actionSheetPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ActionSheetShowcase />}
      title={copy.title}
    >
      <ActionSheetExamples />
    </ComponentPage>
  )
}
