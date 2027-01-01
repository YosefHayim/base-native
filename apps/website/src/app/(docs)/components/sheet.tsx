// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import copy from '@/copy/sheet.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { sheetPlayground } from '@/docs/playgrounds/overlays/sheet'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SheetExamples } from '@/examples/overlays/sheet-examples'
import { SheetShowcase } from '@/examples/overlays/sheet-showcase'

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
