import copy from '@/copy/button-group.json'
import { ComponentPage } from '@/docs/component-page'
import { buttonGroupPlayground } from '@/docs/playgrounds/button-group'
import { ButtonGroupPreview } from '@/pages/button-group-preview'
import { ButtonGroupShowcase } from '@/pages/button-group-showcase'

export function ButtonGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={buttonGroupPlayground}
      previewPath="/preview/button-group"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ButtonGroupShowcase />}
      title={copy.title}
    >
      <ButtonGroupPreview />
    </ComponentPage>
  )
}
