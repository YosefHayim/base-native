import copy from '@/copy/passport-stamps.json'
import { ComponentPage } from '@/docs/component-page'
import { passportStampsPlayground } from '@/docs/playgrounds/passport-stamps'
import { PassportStampsPreview } from '@/pages/passport-stamps-preview'
import { PassportStampsShowcase } from '@/pages/passport-stamps-showcase'

export function PassportStampsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={passportStampsPlayground}
      previewPath="/preview/passport-stamps"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PassportStampsShowcase />}
      title={copy.title}
    >
      <PassportStampsPreview />
    </ComponentPage>
  )
}
