// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SignedInDevicesExamples } from '@/components/lists-and-tables/signed-in-devices/examples'
import { signedInDevicesPlayground } from '@/components/lists-and-tables/signed-in-devices/playground'
import { SignedInDevicesShowcase } from '@/components/lists-and-tables/signed-in-devices/showcase'
import copy from '@/components/lists-and-tables/signed-in-devices/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
