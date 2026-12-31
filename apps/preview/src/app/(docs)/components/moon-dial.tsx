// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/moon-dial.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { moonDialPlayground } from '@/docs/playgrounds/dates-and-times/moon-dial'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MoonDialExamples } from '@/examples/dates-and-times/moon-dial-examples'
import { MoonDialShowcase } from '@/examples/dates-and-times/moon-dial-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/moon-dial',
    copy.description,
  )
}

export default function MoonDialPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={moonDialPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MoonDialShowcase />}
      title={copy.title}
    >
      <MoonDialExamples />
    </ComponentPage>
  )
}
