// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CodeScannerExamples } from '@/components/media/code-scanner/examples'
import { codeScannerPlayground } from '@/components/media/code-scanner/playground'
import { CodeScannerShowcase } from '@/components/media/code-scanner/showcase'
import copy from '@/components/media/code-scanner/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/code-scanner',
    copy.description,
  )
}

export default function CodeScannerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={codeScannerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CodeScannerShowcase />}
      title={copy.title}
    >
      <CodeScannerExamples />
    </ComponentPage>
  )
}
