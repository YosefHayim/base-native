import copy from '@/copy/text-editors.json'
import { ComponentPage } from '@/docs/component-page'
import { textEditorsPlayground } from '@/docs/playgrounds/text-editors'
import { TextEditorsPreview } from '@/pages/text-editors-preview'
import { TextEditorsShowcase } from '@/pages/text-editors-showcase'

export function TextEditorsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={textEditorsPlayground}
      previewPath="/preview/text-editors"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TextEditorsShowcase />}
      title={copy.title}
    >
      <TextEditorsPreview />
    </ComponentPage>
  )
}
