import copy from '@/copy/waiting-shutter.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { waitingShutterPlayground } from '@/docs/playgrounds/waiting-shutter'
import { WaitingShutterPreview } from '@/pages/waiting-shutter-preview'
import { WaitingShutterShowcase } from '@/pages/waiting-shutter-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/waiting-shutter',
    copy.description,
  )
}

export default function WaitingShutterPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={waitingShutterPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<WaitingShutterShowcase />}
      title={copy.title}
    >
      <WaitingShutterPreview />
    </ComponentPage>
  )
}
