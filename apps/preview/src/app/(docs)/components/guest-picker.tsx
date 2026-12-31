// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/guest-picker.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { guestPickerPlayground } from '@/docs/playgrounds/choices/guest-picker'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { GuestPickerExamples } from '@/examples/choices/guest-picker-examples'
import { GuestPickerShowcase } from '@/examples/choices/guest-picker-showcase'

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
