import copy from '@/copy/action-sheet.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { actionSheetPlayground } from '@/docs/playgrounds/action-sheet'
import { ActionSheetExamples } from '@/pages/action-sheet-examples'
import { ActionSheetShowcase } from '@/pages/action-sheet-showcase'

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
