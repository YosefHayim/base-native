import copy from '@/copy/sticker-peel.json'
import { ComponentPage } from '@/docs/component-page'
import { StickerPeelPreview } from '@/pages/sticker-peel-preview'
import { StickerPeelShowcase } from '@/pages/sticker-peel-showcase'

export function StickerPeelPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/sticker-peel"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<StickerPeelShowcase />}
      title={copy.title}
    >
      <StickerPeelPreview />
    </ComponentPage>
  )
}
