import copy from '@/copy/button.json'
import { ComponentPage } from '@/docs/component-page'
import { buttonPlayground } from '@/docs/playgrounds/button'
import en from '@/en.json'
import { ButtonPreview } from '@/pages/button-preview'
import { ButtonShowcase } from '@/pages/button-showcase'

export function ButtonPage() {
  return (
    <ComponentPage
      description={en.buttonDescription}
      playground={buttonPlayground}
      previewPath="/preview/button"
      reference={{
        apiRows: [...en.buttonApi, ...copy.api],
        codeSample: en.buttonCodeSample,
        installCommand: en.buttonInstallCommand,
        manualImport: en.buttonManualImport,
      }}
      showcase={<ButtonShowcase />}
      title={en.buttonTitle}
    >
      <ButtonPreview />
    </ComponentPage>
  )
}
