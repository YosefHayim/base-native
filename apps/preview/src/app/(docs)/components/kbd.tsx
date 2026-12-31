// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/kbd.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { kbdPlayground } from '@/docs/playgrounds/words-and-labels/kbd'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { KbdExamples } from '@/examples/words-and-labels/kbd-examples'
import { KbdShowcase } from '@/examples/words-and-labels/kbd-showcase'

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
