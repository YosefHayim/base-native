// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/input-otp.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { inputOtpPlayground } from '@/docs/playgrounds/fields/input-otp'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { InputOTPExamples } from '@/examples/fields/input-otp-examples'
import { InputOTPShowcase } from '@/examples/fields/input-otp-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/input-otp',
    copy.description,
  )
}

export default function InputOTPPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={inputOtpPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<InputOTPShowcase />}
      title={copy.title}
    >
      <InputOTPExamples />
    </ComponentPage>
  )
}
