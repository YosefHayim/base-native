// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { WaitingShutterExamples } from '@/components/play/waiting-shutter/examples'
import { waitingShutterPlayground } from '@/components/play/waiting-shutter/playground'
import { WaitingShutterShowcase } from '@/components/play/waiting-shutter/showcase'
import copy from '@/components/play/waiting-shutter/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
      <WaitingShutterExamples />
    </ComponentPage>
  )
}
