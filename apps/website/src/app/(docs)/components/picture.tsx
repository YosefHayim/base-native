// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PictureExamples } from '@/components/media/picture/examples'
import { picturePlayground } from '@/components/media/picture/playground'
import { PictureShowcase } from '@/components/media/picture/showcase'
import copy from '@/components/media/picture/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/picture',
    copy.description,
  )
}

export default function PicturePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={picturePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PictureShowcase />}
      title={copy.title}
    >
      <PictureExamples />
    </ComponentPage>
  )
}
