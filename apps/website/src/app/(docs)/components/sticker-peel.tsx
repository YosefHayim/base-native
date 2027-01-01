// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { StickerPeelExamples } from '@/components/play/sticker-peel/examples'
import { stickerPeelPlayground } from '@/components/play/sticker-peel/playground'
import { StickerPeelShowcase } from '@/components/play/sticker-peel/showcase'
import copy from '@/components/play/sticker-peel/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
      <StickerPeelExamples />
    </ComponentPage>
  )
}
