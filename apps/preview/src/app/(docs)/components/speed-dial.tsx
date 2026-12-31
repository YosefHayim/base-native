// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/speed-dial.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { speedDialPlayground } from '@/docs/playgrounds/buttons/speed-dial'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SpeedDialExamples } from '@/examples/buttons/speed-dial-examples'
import { SpeedDialShowcase } from '@/examples/buttons/speed-dial-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/speed-dial',
    copy.description,
  )
}

export default function SpeedDialPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={speedDialPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SpeedDialShowcase />}
      title={copy.title}
    >
      <SpeedDialExamples />
    </ComponentPage>
  )
}
