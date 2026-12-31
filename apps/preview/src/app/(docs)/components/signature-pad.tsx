// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/signature-pad.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { signaturePadPlayground } from '@/docs/playgrounds/fields/signature-pad'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SignaturePadExamples } from '@/examples/fields/signature-pad-examples'
import { SignaturePadShowcase } from '@/examples/fields/signature-pad-showcase'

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
