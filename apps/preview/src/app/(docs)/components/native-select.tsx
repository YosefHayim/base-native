// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/native-select.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { nativeSelectPlayground } from '@/docs/playgrounds/choices/native-select'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { NativeSelectExamples } from '@/examples/choices/native-select-examples'
import { NativeSelectShowcase } from '@/examples/choices/native-select-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/native-select',
    copy.description,
  )
}

export default function NativeSelectPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={nativeSelectPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<NativeSelectShowcase />}
      title={copy.title}
    >
      <NativeSelectExamples />
    </ComponentPage>
  )
}
