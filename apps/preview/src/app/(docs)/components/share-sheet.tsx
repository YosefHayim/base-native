// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/share-sheet.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { shareSheetPlayground } from '@/docs/playgrounds/overlays/share-sheet'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ShareSheetExamples } from '@/examples/overlays/share-sheet-examples'
import { ShareSheetShowcase } from '@/examples/overlays/share-sheet-showcase'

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
