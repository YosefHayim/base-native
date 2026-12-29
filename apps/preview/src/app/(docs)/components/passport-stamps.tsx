import copy from '@/copy/passport-stamps.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { passportStampsPlayground } from '@/docs/playgrounds/passport-stamps'
import { PassportStampsPreview } from '@/pages/passport-stamps-preview'
import { PassportStampsShowcase } from '@/pages/passport-stamps-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/passport-stamps',
    copy.description,
  )
}

export default function PassportStampsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={passportStampsPlayground}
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
