// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PassportStampsExamples } from '@/components/play/passport-stamps/examples'
import { passportStampsPlayground } from '@/components/play/passport-stamps/playground'
import { PassportStampsShowcase } from '@/components/play/passport-stamps/showcase'
import copy from '@/components/play/passport-stamps/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
      <PassportStampsExamples />
    </ComponentPage>
  )
}
