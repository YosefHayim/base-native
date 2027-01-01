// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { InputOTPExamples } from '@/components/fields/input-otp/examples'
import { inputOtpPlayground } from '@/components/fields/input-otp/playground'
import { InputOTPShowcase } from '@/components/fields/input-otp/showcase'
import copy from '@/components/fields/input-otp/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
