// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MoonDialExamples } from '@/components/dates-and-times/moon-dial/examples'
import { moonDialPlayground } from '@/components/dates-and-times/moon-dial/playground'
import { MoonDialShowcase } from '@/components/dates-and-times/moon-dial/showcase'
import copy from '@/components/dates-and-times/moon-dial/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
