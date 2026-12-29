import copy from '@/copy/toss-bin.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { tossBinPlayground } from '@/docs/playgrounds/toss-bin'
import { TossBinPreview } from '@/pages/toss-bin-preview'
import { TossBinShowcase } from '@/pages/toss-bin-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/toss-bin',
    copy.description,
  )
}

export default function TossBinPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tossBinPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TossBinShowcase />}
      title={copy.title}
    >
      <TossBinPreview />
    </ComponentPage>
  )
}
