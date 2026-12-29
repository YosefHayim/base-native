import copy from '@/copy/moon-dial.json'
import { ComponentPage } from '@/docs/component-page'
import { moonDialPlayground } from '@/docs/playgrounds/moon-dial'
import { MoonDialPreview } from '@/pages/moon-dial-preview'
import { MoonDialShowcase } from '@/pages/moon-dial-showcase'

export function MoonDialPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={moonDialPlayground}
      previewPath="/preview/moon-dial"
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
