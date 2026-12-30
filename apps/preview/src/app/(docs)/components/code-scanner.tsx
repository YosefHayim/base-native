// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/code-scanner.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { codeScannerPlayground } from '@/docs/playgrounds/media/code-scanner'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CodeScannerExamples } from '@/examples/media/code-scanner-examples'
import { CodeScannerShowcase } from '@/examples/media/code-scanner-showcase'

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
