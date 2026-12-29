import copy from '@/copy/teleprompter.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { teleprompterPlayground } from '@/docs/playgrounds/teleprompter'
import { TeleprompterPreview } from '@/pages/teleprompter-preview'
import { TeleprompterShowcase } from '@/pages/teleprompter-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/teleprompter',
    copy.description,
  )
}

export default function TeleprompterPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={teleprompterPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TeleprompterShowcase />}
      title={copy.title}
    >
      <TeleprompterPreview />
    </ComponentPage>
  )
}
