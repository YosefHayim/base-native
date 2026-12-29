import copy from '@/copy/sheet.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { sheetPlayground } from '@/docs/playgrounds/sheet'
import { SheetExamples } from '@/pages/sheet-examples'
import { SheetShowcase } from '@/pages/sheet-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/sheet', copy.description)
}

export default function SheetPage() {
  return (
    <ComponentPage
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
