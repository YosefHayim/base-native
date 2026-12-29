import copy from '@/copy/button.json'
import { ComponentPage } from '@/docs/component-page'
import { buttonPlayground } from '@/docs/playgrounds/button'
import { ButtonPreview } from '@/pages/button-preview'
import { ButtonShowcase } from '@/pages/button-showcase'

export function ButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={buttonPlayground}
      previewPath="/preview/button"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ButtonShowcase />}
      title={copy.title}
    >
      <ButtonPreview />
    </ComponentPage>
  )
}
