// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { KbdExamples } from '@/components/words-and-labels/kbd/examples'
import { kbdPlayground } from '@/components/words-and-labels/kbd/playground'
import { KbdShowcase } from '@/components/words-and-labels/kbd/showcase'
import copy from '@/components/words-and-labels/kbd/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/kbd', copy.description)
}

export default function KbdPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={kbdPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<KbdShowcase />}
      title={copy.title}
    >
      <KbdExamples />
    </ComponentPage>
  )
}
