// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CountdownExamples } from '@/components/dates-and-times/countdown/examples'
import { countdownPlayground } from '@/components/dates-and-times/countdown/playground'
import { CountdownShowcase } from '@/components/dates-and-times/countdown/showcase'
import copy from '@/components/dates-and-times/countdown/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/countdown',
    copy.description,
  )
}

export default function CountdownPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={countdownPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CountdownShowcase />}
      title={copy.title}
    >
      <CountdownExamples />
    </ComponentPage>
  )
}
