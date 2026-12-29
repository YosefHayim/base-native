import copy from '@/copy/share-sheet.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { shareSheetPlayground } from '@/docs/playgrounds/share-sheet'
import { ShareSheetExamples } from '@/pages/share-sheet-examples'
import { ShareSheetShowcase } from '@/pages/share-sheet-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/share-sheet',
    copy.description,
  )
}

export default function ShareSheetPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={shareSheetPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ShareSheetShowcase />}
      title={copy.title}
    >
      <ShareSheetExamples />
    </ComponentPage>
  )
}
