import copy from '@/copy/signature-pad.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { signaturePadPlayground } from '@/docs/playgrounds/signature-pad'
import { SignaturePadExamples } from '@/pages/signature-pad-examples'
import { SignaturePadShowcase } from '@/pages/signature-pad-showcase'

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
