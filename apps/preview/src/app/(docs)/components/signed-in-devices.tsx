// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/signed-in-devices.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { signedInDevicesPlayground } from '@/docs/playgrounds/lists-and-tables/signed-in-devices'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SignedInDevicesExamples } from '@/examples/lists-and-tables/signed-in-devices-examples'
import { SignedInDevicesShowcase } from '@/examples/lists-and-tables/signed-in-devices-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/signed-in-devices',
    copy.description,
  )
}

export default function SignedInDevicesPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={signedInDevicesPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SignedInDevicesShowcase />}
      title={copy.title}
    >
      <SignedInDevicesExamples />
    </ComponentPage>
  )
}
