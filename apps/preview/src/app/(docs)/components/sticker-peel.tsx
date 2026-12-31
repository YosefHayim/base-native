// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/sticker-peel.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { stickerPeelPlayground } from '@/docs/playgrounds/play/sticker-peel'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { StickerPeelExamples } from '@/examples/play/sticker-peel-examples'
import { StickerPeelShowcase } from '@/examples/play/sticker-peel-showcase'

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
