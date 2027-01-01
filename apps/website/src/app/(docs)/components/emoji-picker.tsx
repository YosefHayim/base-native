// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { EmojiPickerExamples } from '@/components/choices/emoji-picker/examples'
import { emojiPickerPlayground } from '@/components/choices/emoji-picker/playground'
import { EmojiPickerShowcase } from '@/components/choices/emoji-picker/showcase'
import copy from '@/components/choices/emoji-picker/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
