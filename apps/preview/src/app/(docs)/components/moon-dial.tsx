import copy from '@/copy/moon-dial.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { moonDialPlayground } from '@/docs/playgrounds/moon-dial'
import { MoonDialPreview } from '@/pages/moon-dial-preview'
import { MoonDialShowcase } from '@/pages/moon-dial-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/moon-dial',
    copy.description,
  )
}

export default function MoonDialPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={moonDialPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MoonDialShowcase />}
      title={copy.title}
    >
      <MoonDialPreview />
    </ComponentPage>
  )
}
