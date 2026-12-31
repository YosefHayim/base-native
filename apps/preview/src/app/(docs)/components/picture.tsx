// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/picture.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { picturePlayground } from '@/docs/playgrounds/media/picture'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PictureExamples } from '@/examples/media/picture-examples'
import { PictureShowcase } from '@/examples/media/picture-showcase'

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
