// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/emoji-picker.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { emojiPickerPlayground } from '@/docs/playgrounds/choices/emoji-picker'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { EmojiPickerExamples } from '@/examples/choices/emoji-picker-examples'
import { EmojiPickerShowcase } from '@/examples/choices/emoji-picker-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/emoji-picker',
    copy.description,
  )
}

export default function EmojiPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={emojiPickerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<EmojiPickerShowcase />}
      title={copy.title}
    >
      <EmojiPickerExamples />
    </ComponentPage>
  )
}
