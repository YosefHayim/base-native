// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/passport-stamps.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { passportStampsPlayground } from '@/docs/playgrounds/play/passport-stamps'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PassportStampsExamples } from '@/examples/play/passport-stamps-examples'
import { PassportStampsShowcase } from '@/examples/play/passport-stamps-showcase'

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
