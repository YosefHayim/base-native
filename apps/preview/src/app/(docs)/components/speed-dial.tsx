import copy from '@/copy/speed-dial.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { speedDialPlayground } from '@/docs/playgrounds/speed-dial'
import { SpeedDialPreview } from '@/pages/speed-dial-preview'
import { SpeedDialShowcase } from '@/pages/speed-dial-showcase'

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
      <SpeedDialPreview />
    </ComponentPage>
  )
}
