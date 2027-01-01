// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { NativeSelectExamples } from '@/components/choices/native-select/examples'
import { nativeSelectPlayground } from '@/components/choices/native-select/playground'
import { NativeSelectShowcase } from '@/components/choices/native-select/showcase'
import copy from '@/components/choices/native-select/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
