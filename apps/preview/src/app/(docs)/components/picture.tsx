import copy from '@/copy/picture.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { picturePlayground } from '@/docs/playgrounds/picture'
import { PictureExamples } from '@/pages/picture-examples'
import { PictureShowcase } from '@/pages/picture-showcase'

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
