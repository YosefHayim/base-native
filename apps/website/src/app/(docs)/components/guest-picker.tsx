// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { GuestPickerExamples } from '@/components/choices/guest-picker/examples'
import { guestPickerPlayground } from '@/components/choices/guest-picker/playground'
import { GuestPickerShowcase } from '@/components/choices/guest-picker/showcase'
import copy from '@/components/choices/guest-picker/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/guest-picker',
    copy.description,
  )
}

export default function GuestPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={guestPickerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<GuestPickerShowcase />}
      title={copy.title}
    >
      <GuestPickerExamples />
    </ComponentPage>
  )
}
