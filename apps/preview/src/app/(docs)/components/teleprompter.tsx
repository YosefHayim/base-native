// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/teleprompter.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { teleprompterPlayground } from '@/docs/playgrounds/media/teleprompter'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TeleprompterExamples } from '@/examples/media/teleprompter-examples'
import { TeleprompterShowcase } from '@/examples/media/teleprompter-showcase'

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
