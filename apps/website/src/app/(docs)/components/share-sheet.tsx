// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ShareSheetExamples } from '@/components/overlays/share-sheet/examples'
import { shareSheetPlayground } from '@/components/overlays/share-sheet/playground'
import { ShareSheetShowcase } from '@/components/overlays/share-sheet/showcase'
import copy from '@/components/overlays/share-sheet/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
