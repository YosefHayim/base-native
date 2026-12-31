// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/waiting-shutter.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { waitingShutterPlayground } from '@/docs/playgrounds/play/waiting-shutter'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { WaitingShutterExamples } from '@/examples/play/waiting-shutter-examples'
import { WaitingShutterShowcase } from '@/examples/play/waiting-shutter-showcase'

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
