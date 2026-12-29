import copy from '@/copy/native-select.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { nativeSelectPlayground } from '@/docs/playgrounds/native-select'
import { NativeSelectExamples } from '@/pages/native-select-examples'
import { NativeSelectShowcase } from '@/pages/native-select-showcase'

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
