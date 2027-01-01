// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SignaturePadExamples } from '@/components/fields/signature-pad/examples'
import { signaturePadPlayground } from '@/components/fields/signature-pad/playground'
import { SignaturePadShowcase } from '@/components/fields/signature-pad/showcase'
import copy from '@/components/fields/signature-pad/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/signature-pad',
    copy.description,
  )
}

export default function SignaturePadPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={signaturePadPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SignaturePadShowcase />}
      title={copy.title}
    >
      <SignaturePadExamples />
    </ComponentPage>
  )
}
