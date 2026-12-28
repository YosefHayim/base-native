import copy from '@/copy/picture.json'
import { ComponentPage } from '@/docs/component-page'
import { picturePlayground } from '@/docs/playgrounds/picture'
import { PicturePreview } from '@/pages/picture-preview'
import { PictureShowcase } from '@/pages/picture-showcase'

export function PicturePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={picturePlayground}
      previewPath="/preview/picture"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PictureShowcase />}
      title={copy.title}
    >
      <PicturePreview />
    </ComponentPage>
  )
}
