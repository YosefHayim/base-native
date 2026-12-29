import copy from '@/copy/code-scanner.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { codeScannerPlayground } from '@/docs/playgrounds/code-scanner'
import { CodeScannerPreview } from '@/pages/code-scanner-preview'
import { CodeScannerShowcase } from '@/pages/code-scanner-showcase'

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
      <CodeScannerPreview />
    </ComponentPage>
  )
}
