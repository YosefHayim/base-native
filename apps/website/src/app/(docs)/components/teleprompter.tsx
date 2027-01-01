// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TeleprompterExamples } from '@/components/media/teleprompter/examples'
import { teleprompterPlayground } from '@/components/media/teleprompter/playground'
import { TeleprompterShowcase } from '@/components/media/teleprompter/showcase'
import copy from '@/components/media/teleprompter/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/teleprompter',
    copy.description,
  )
}

export default function TeleprompterPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={teleprompterPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TeleprompterShowcase />}
      title={copy.title}
    >
      <TeleprompterExamples />
    </ComponentPage>
  )
}
