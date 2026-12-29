import copy from '@/copy/sticker-peel.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { stickerPeelPlayground } from '@/docs/playgrounds/sticker-peel'
import { StickerPeelPreview } from '@/pages/sticker-peel-preview'
import { StickerPeelShowcase } from '@/pages/sticker-peel-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/sticker-peel',
    copy.description,
  )
}

export default function StickerPeelPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={stickerPeelPlayground}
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
