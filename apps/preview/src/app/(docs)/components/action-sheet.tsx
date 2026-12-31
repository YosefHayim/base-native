// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/action-sheet.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { actionSheetPlayground } from '@/docs/playgrounds/overlays/action-sheet'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ActionSheetExamples } from '@/examples/overlays/action-sheet-examples'
import { ActionSheetShowcase } from '@/examples/overlays/action-sheet-showcase'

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
