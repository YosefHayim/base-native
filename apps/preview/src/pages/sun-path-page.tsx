import placeCopy from '@/copy/my-place.json'
import copy from '@/copy/sun-path.json'
import { ComponentPage } from '@/docs/component-page'
import { SunPathPreview } from '@/pages/sun-path-preview'
import { SunPathShowcase } from '@/pages/sun-path-showcase'

export function SunPathPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/sun-path"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
        installStep: placeCopy.phoneStep,
      }}
      showcase={<SunPathShowcase />}
      title={copy.title}
    >
      <SunPathPreview />
    </ComponentPage>
  )
}
