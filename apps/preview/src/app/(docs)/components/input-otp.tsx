import copy from '@/copy/input-otp.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { inputOtpPlayground } from '@/docs/playgrounds/input-otp'
import { InputOTPExamples } from '@/pages/input-otp-examples'
import { InputOTPShowcase } from '@/pages/input-otp-showcase'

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
