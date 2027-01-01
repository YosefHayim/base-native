// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SheetExamples } from '@/components/overlays/sheet/examples'
import { sheetPlayground } from '@/components/overlays/sheet/playground'
import { SheetShowcase } from '@/components/overlays/sheet/showcase'
import copy from '@/components/overlays/sheet/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/sheet', copy.description)
}

export default function SheetPage() {
  return (
    <ComponentPage
      askedQuestions={copy.askedQuestions}
      description={copy.description}
      playground={sheetPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SheetShowcase />}
      title={copy.title}
    >
      <SheetExamples />
    </ComponentPage>
  )
}
